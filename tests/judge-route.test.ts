import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

function req(body: unknown) {
  return new Request("http://localhost/api/judge", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": "1.2.3.4" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/judge", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("AI_GATEWAY_API_KEY", "");
    vi.stubEnv("VERCEL_OIDC_TOKEN", "");
    vi.stubEnv("OPENAI_API_KEY", "");
    vi.stubEnv("JUDGE_DISABLED", "1");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("scores bank answers by grade", async () => {
    const { POST } = await import("@/app/api/judge/route");
    const res = await POST(req({ promptId: "dog-breed", answer: "labs" }));
    expect(await res.json()).toMatchObject({ tierId: "sun-deck", points: 100, source: "bank", matched: "Labrador" });
  });

  it("sinks gibberish instead of giving it 30 points", async () => {
    const { POST } = await import("@/app/api/judge/route");
    const res = await POST(req({ promptId: "dog-breed", answer: "zxqvbn" }));
    expect(await res.json()).toMatchObject({ tierId: "sunk", points: 0 });
  });

  it("validates input", async () => {
    const { POST } = await import("@/app/api/judge/route");
    expect((await POST(req("{bad"))).status).toBe(400);
    expect((await POST(req({ promptId: "dog-breed", answer: 5 }))).status).toBe(400);
    expect((await POST(req({ promptId: "nope", answer: "x" }))).status).toBe(404);
  });

  it("uses the LLM verdict when a judge is configured", async () => {
    vi.stubEnv("JUDGE_DISABLED", "");
    vi.stubEnv("AI_GATEWAY_API_KEY", "k");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ choices: [{ message: { content: '{"valid":true,"grade":4}' } }] }))),
    );
    const { POST } = await import("@/app/api/judge/route");
    const res = await POST(req({ promptId: "dog-breed", answer: "Rottweiler" + Math.random().toString(36).replace(/[0-9.]/g, "").slice(0, 3) }));
    expect(await res.json()).toMatchObject({ source: "llm", tierId: "high-tide", points: 60 });
  });

  it("falls back to Ripple (uncached) when the judge errors", async () => {
    vi.stubEnv("JUDGE_DISABLED", "");
    vi.stubEnv("AI_GATEWAY_API_KEY", "k");
    vi.stubGlobal("fetch", vi.fn(async () => new Response("down", { status: 503 })));
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const { POST } = await import("@/app/api/judge/route");
    const res = await POST(req({ promptId: "cheese", answer: "Wensleydale" }));
    expect(await res.json()).toMatchObject({ source: "fallback", tierId: "ripple", points: 30 });
  });
});
