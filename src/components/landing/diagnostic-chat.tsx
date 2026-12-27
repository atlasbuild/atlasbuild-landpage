"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { sendDiagnostic } from "@/app/actions/send-diagnostic";
import {
  CHOICES,
  CONTACT_STEPS,
  OPTIONAL_STEPS,
  PROBLEM_EVENT,
  estimateHours,
  isChoiceStep,
  notesFor,
  stepsFor,
  validateText,
  type Answers,
  type Problem,
  type Step,
  type TextError,
  type TextStep,
} from "@/lib/diagnostic";
import type { Shape } from "@/lib/particle-shapes";
import { Stage } from "./stage";

const CONTACT_EMAIL = "contato@atlasbuild.io";
const TYPING_MS = 650;
const INPUT: Record<TextStep, { type: string; autoComplete: string }> = {
  detail: { type: "text", autoComplete: "off" },
  name: { type: "text", autoComplete: "name" },
  company: { type: "text", autoComplete: "organization" },
  email: { type: "email", autoComplete: "email" },
  phone: { type: "tel", autoComplete: "tel" },
};

const PROBLEM_SHAPE: Record<Problem, Shape> = {
  spreadsheet: "sheet",
  tools: "network",
  support: "bubble",
  numbers: "bars",
  legacy: "legacy",
  idea: "spark",
};

type Status = "asking" | "sending" | "sent" | "rate" | "error";

export function DiagnosticChat() {
  const t = useTranslations("chat");
  const [answers, setAnswers] = useState<Answers>({});
  const [typing, setTyping] = useState(false);
  const [status, setStatus] = useState<Status>("asking");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<TextError | null>(null);
  const [website, setWebsite] = useState("");
  const logRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  const steps = stepsFor(answers);
  const answered = steps.filter((step) => answers[step] !== undefined);
  const current = steps.find((step) => answers[step] === undefined);
  const showComposer = !typing && status === "asking" && current;

  useEffect(() => {
    if (!typing) return;
    const timer = setTimeout(() => setTyping(false), TYPING_MS);
    return () => clearTimeout(timer);
  }, [typing]);

  // Rola só a caixa do chat, nunca a página, e leva o foco para a próxima resposta.
  useEffect(() => {
    if (!started.current) return;
    const log = logRef.current;
    const turns = log?.querySelectorAll<HTMLElement>("[data-turn]");
    const last = turns?.[turns.length - 1];
    if (log && last) log.scrollTop = last.offsetTop - 16;
    // No toque, focar o campo abriria o teclado por cima do resultado.
    if (!typing && matchMedia("(pointer: fine)").matches) {
      composerRef.current
        ?.querySelector<HTMLElement>("input:not([tabindex]), button")
        ?.focus({ preventScroll: true });
    }
  }, [answers, typing, status]);

  // A primeira pergunta também aparece no topo da página.
  useEffect(() => {
    function onProblem(event: Event) {
      const { detail } = event as CustomEvent<Problem>;
      started.current = true;
      setAnswers({ problem: detail });
      setStatus("asking");
      setDraft("");
      setError(null);
      setTyping(true);
    }
    window.addEventListener(PROBLEM_EVENT, onProblem);
    return () => window.removeEventListener(PROBLEM_EVENT, onProblem);
  }, []);

  async function submit(all: Answers) {
    setStatus("sending");
    try {
      const result = await sendDiagnostic({ ...all, website });
      setStatus(result.ok ? "sent" : result.reason);
    } catch {
      setStatus("error");
    }
  }

  function answer(step: Step, value: string) {
    started.current = true;
    const next = { ...answers, [step]: value };
    setAnswers(next);
    setDraft("");
    setError(null);
    if (stepsFor(next).every((s) => next[s] !== undefined)) void submit(next);
    else setTyping(true);
  }

  function submitText(event: FormEvent, step: TextStep) {
    event.preventDefault();
    const result = validateText(step, draft);
    if ("error" in result) setError(result.error);
    else answer(step, result.value);
  }

  function back() {
    const last = answered[answered.length - 1];
    const next = { ...answers };
    delete next[last];
    setAnswers(next);
    setDraft(isChoiceStep(last) ? "" : (answers[last] ?? ""));
    setError(null);
  }

  function restart() {
    setAnswers({});
    setDraft("");
    setError(null);
    setStatus("asking");
  }

  function answerLabel(step: Step) {
    const value = answers[step];
    if (!value) return t("skipped");
    return isChoiceStep(step)
      ? t(`steps.${step}.options.${value}.label`)
      : value;
  }

  function echo(step: Step) {
    if (!isChoiceStep(step)) return null;
    const hours = step === "hours" ? estimateHours(answers) : null;
    if (hours) {
      return hours.max === null
        ? t("hoursEcho.from", { min: hours.min })
        : t("hoursEcho.range", { min: hours.min, max: hours.max });
    }
    const key = `steps.${step}.options.${answers[step]}.echo`;
    return t.has(key) ? t(key) : null;
  }

  function mailto() {
    const body = answered
      .map((step) => `${t(`steps.${step}.question`)}\n${answerLabel(step)}`)
      .join("\n\n");
    const subject = t("mailSubject", { name: answers.name ?? "" });
    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  const isContact = (CONTACT_STEPS as readonly Step[]).includes(
    current as Step,
  );

  const shape: Shape =
    status === "sent" || !answers.problem
      ? "globe"
      : answers.detail !== undefined
        ? "check"
        : PROBLEM_SHAPE[answers.problem as Problem];

  return (
    <div className="chat-area">
      <div className="chat" id="conversa">
        <div
          className="chat-log"
          ref={logRef}
          role="log"
          aria-label={t("label")}
          tabIndex={0}
        >
          <p className="bub bot">{t("intro")}</p>
          <p className="bub bot">{t("steps.problem.question")}</p>
          {answered.map((step) => {
            const reply = echo(step);
            const following = steps[steps.indexOf(step) + 1];
            const isLast = step === answered[answered.length - 1];
            const waiting = isLast && typing;
            return (
              <div className="turn" data-turn key={step}>
                <p className="bub me">{answerLabel(step)}</p>
                {waiting ? (
                  <p className="bub bot dots">
                    <span className="sr-only">{t("typing")}</span>
                    <i />
                    <i />
                    <i />
                  </p>
                ) : (
                  <>
                    {reply && <p className="bub bot">{reply}</p>}
                    {step === "detail" && <Result answers={answers} />}
                    {following && (
                      <p className="bub bot">
                        {t(`steps.${following}.question`)}
                      </p>
                    )}
                  </>
                )}
              </div>
            );
          })}
          {status !== "asking" && (
            <div className="turn" data-turn>
              <p className="bub bot" role="status">
                {status === "sending" && t("sending")}
                {status === "sent" &&
                  t("sent", {
                    name: answers.name ?? "",
                    email: answers.email ?? "",
                  })}
                {status === "rate" && t("rateLimited")}
                {status === "error" && t("failed")}
              </p>
            </div>
          )}
        </div>

        <div className="chat-composer" ref={composerRef}>
          {showComposer && isChoiceStep(current) && (
            <div
              className="opts"
              role="group"
              aria-label={t(`steps.${current}.question`)}
            >
              {CHOICES[current].map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => answer(current, option)}
                >
                  {t(`steps.${current}.options.${option}.label`)}
                </button>
              ))}
            </div>
          )}
          {showComposer && !isChoiceStep(current) && (
            <form
              className="chat-form"
              noValidate
              onSubmit={(event) => submitText(event, current)}
            >
              <input
                key={current}
                {...INPUT[current]}
                name={current}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={t(`steps.${current}.placeholder`)}
                aria-label={t(`steps.${current}.question`)}
                aria-invalid={error !== null}
                aria-describedby={error ? "chat-error" : undefined}
              />
              <input
                className="hp"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
              />
              <button className="btn" type="submit">
                {t("send")}
              </button>
              {OPTIONAL_STEPS.includes(current) && (
                <button
                  className="btn-ghost"
                  type="button"
                  onClick={() => answer(current, "")}
                >
                  {t("skip")}
                </button>
              )}
            </form>
          )}
          {error && (
            <p className="chat-error" id="chat-error" role="alert">
              {t(`errors.${error}`)}
            </p>
          )}
          {(status === "error" || status === "rate") && (
            <div className="chat-form">
              {status === "error" && (
                <button
                  className="btn"
                  type="button"
                  onClick={() => void submit(answers)}
                >
                  {t("retry")}
                </button>
              )}
              <a className="btn-ghost" href={mailto()}>
                {t("mail")}
              </a>
            </div>
          )}
          <div className="chat-foot">
            {showComposer && isContact && <span>{t("privacy")}</span>}
            {showComposer && answered.length > 0 && (
              <button type="button" onClick={back}>
                {t("back")}
              </button>
            )}
            {status === "sent" && (
              <button type="button" onClick={restart}>
                {t("restart")}
              </button>
            )}
          </div>
        </div>
      </div>
      <Stage className="stage-chat" shape={shape} />
    </div>
  );
}

function Result({ answers }: { answers: Answers }) {
  const t = useTranslations("chat.result");
  const hours = estimateHours(answers);
  const notes = notesFor(answers);

  return (
    <div className="result">
      <h3>{t("title")}</h3>
      {answers.hours && (
        <>
          <h4>{t("hoursLabel")}</h4>
          {hours ? (
            <>
              <p className="big">
                {hours.max === null
                  ? t("hoursFrom", { min: hours.min })
                  : t("hoursRange", { min: hours.min, max: hours.max })}
              </p>
              <p className="basis">{t("hoursBasis")}</p>
            </>
          ) : (
            <p>{t("hoursUnknown")}</p>
          )}
        </>
      )}
      <h4>{t("firstStepLabel")}</h4>
      <p>{t(`firstStep.${answers.problem}`)}</p>
      {notes.length > 0 && (
        <>
          <h4>{t("noteLabel")}</h4>
          {notes.map((note) => (
            <p key={note}>{t(`notes.${note}`)}</p>
          ))}
        </>
      )}
    </div>
  );
}
