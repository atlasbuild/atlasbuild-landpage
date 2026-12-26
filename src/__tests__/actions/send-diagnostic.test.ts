// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const { send, limit, track } = vi.hoisted(() => ({
  send: vi.fn(),
  limit: vi.fn(),
  track: vi.fn(),
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));
vi.mock("@upstash/redis", () => ({ Redis: class {} }));
vi.mock("@upstash/ratelimit", () => ({
  Ratelimit: class {
    static slidingWindow = () => undefined;
    limit = limit;
  },
}));
vi.mock("@vercel/analytics/server", () => ({ track }));

import { sendDiagnostic } from "@/app/actions/send-diagnostic";

const lead = {
  problem: "spreadsheet",
  sector: "construction",
  overrun: "end",
  people: "two_three",
  hours: "three_five",
  tried: "abandoned",
  urgency: "now",
  detail: "",
  name: "Ana",
  company: "",
  email: "ana@example.com",
  phone: "",
};

describe("sendDiagnostic", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("RESEND_API_KEY", "test");
    vi.stubEnv("RESEND_TO_EMAILS", "team@example.com");
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://redis.test");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test");
    send.mockResolvedValue({ error: null });
    limit.mockResolvedValue({ success: true });
    track.mockResolvedValue(undefined);
  });

  it("emails the team with a direct reply address", async () => {
    expect(await sendDiagnostic(lead)).toEqual({ ok: true });
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: ["team@example.com"],
        replyTo: "ana@example.com",
        subject: "Diagnóstico: Ana",
      }),
    );
  });

  it("still sends when the rate limiter is down", async () => {
    limit.mockRejectedValue(new Error("offline"));
    expect(await sendDiagnostic(lead)).toEqual({ ok: true });
  });

  it("does not report failure when only analytics fails", async () => {
    track.mockRejectedValue(new Error("offline"));
    expect(await sendDiagnostic(lead)).toEqual({ ok: true });
  });

  it("blocks repeated sends", async () => {
    limit.mockResolvedValue({ success: false });
    expect(await sendDiagnostic(lead)).toEqual({ ok: false, reason: "rate" });
    expect(send).not.toHaveBeenCalled();
  });

  it("reports provider errors", async () => {
    send.mockResolvedValue({ error: { message: "nope" } });
    expect(await sendDiagnostic(lead)).toEqual({ ok: false, reason: "error" });
  });

  it("rejects invalid data and ignores bots", async () => {
    expect(await sendDiagnostic({ ...lead, email: "x" })).toEqual({
      ok: false,
      reason: "error",
    });
    expect(await sendDiagnostic({ ...lead, website: "spam" })).toEqual({
      ok: true,
    });
    expect(send).not.toHaveBeenCalled();
  });
});
