"use server";

import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { track } from "@vercel/analytics/server";
import { headers } from "next/headers";
import { Resend } from "resend";
import {
  DiagnosticNotificationEmail,
  type DiagnosticRow,
} from "@/components/emails/diagnostic-notification";
import pt from "@/dictionaries/pt.json";
import {
  diagnosticSchema,
  estimateHours,
  isChoiceStep,
  stepsFor,
  type Answers,
  type SendResult,
} from "@/lib/diagnostic";

/** Fora do ar, o limitador não pode custar um lead: registra e deixa passar. */
async function isRateLimited(ip: string): Promise<boolean> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return false;
  try {
    const limiter = new Ratelimit({
      redis: new Redis({ url, token, retry: { retries: 1 } }),
      limiter: Ratelimit.slidingWindow(3, "1 h"),
      prefix: "contact_form",
    });
    return !(await limiter.limit(ip)).success;
  } catch (error) {
    console.error("Rate limiter unavailable:", error);
    return false;
  }
}

function toRows(answers: Answers): DiagnosticRow[] {
  const rows: DiagnosticRow[] = [];
  for (const step of stepsFor(answers)) {
    const value = answers[step];
    if (!value) continue;
    const text = pt.chat.steps[step];
    const options: Record<string, { label: string }> =
      isChoiceStep(step) && "options" in text ? text.options : {};
    rows.push({
      label: text.question,
      value: options[value]?.label ?? value,
    });
  }
  const hours = estimateHours(answers);
  if (hours) {
    rows.push({
      label: "Estimativa mostrada",
      value:
        hours.max === null
          ? `${hours.min}+ horas por mês`
          : `${hours.min} a ${hours.max} horas por mês`,
    });
  }
  return rows;
}

export async function sendDiagnostic(input: unknown): Promise<SendResult> {
  const parsed = diagnosticSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "error" };

  const { website, ...answers } = parsed.data;
  if (website) return { ok: true };

  const forwarded = (await headers()).get("x-forwarded-for");
  if (await isRateLimited(forwarded?.split(",")[0].trim() || "127.0.0.1")) {
    return { ok: false, reason: "rate" };
  }

  const to = (process.env.RESEND_TO_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim())
    .filter(Boolean);
  if (!process.env.RESEND_API_KEY || to.length === 0) {
    console.error("Diagnostic email is not configured");
    return { ok: false, reason: "error" };
  }

  try {
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.RESEND_FROM_EMAIL || "contato@atlasbuild.io",
      to,
      replyTo: answers.email,
      subject: `Diagnóstico: ${answers.name}${answers.company ? ` - ${answers.company}` : ""}`,
      react: DiagnosticNotificationEmail({
        name: answers.name,
        rows: toRows(answers),
      }),
    });
    if (error) {
      console.error("Resend error:", error);
      return { ok: false, reason: "error" };
    }
  } catch (error) {
    console.error("Diagnostic email failed:", error);
    return { ok: false, reason: "error" };
  }

  // O e-mail já saiu: falha na métrica não pode virar erro para a pessoa.
  await track("diagnostic_sent", {
    problem: answers.problem,
    sector: answers.sector,
    urgency: answers.urgency,
  }).catch(() => undefined);

  return { ok: true };
}
