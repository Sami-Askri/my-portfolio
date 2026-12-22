import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { projectById } from "@/content/site";
import { SYSTEM } from "@/lib/assistant/knowledge";
import { allow } from "@/lib/assistant/limits";
import { scriptedAnswer } from "@/lib/assistant/scripted";

export const maxDuration = 60;

const MODEL = process.env.ASSISTANT_MODEL || "claude-opus-5-5";
// If a safety filter declines by mistake, the API retries on another model.
// Haiku models don't support that.
const FALLBACK = MODEL.includes("haiku")
  ? {}
  : {
      betas: ["server-side-fallback-2026-07-01" as const],
      fallbacks: "default" as const,
    };

const Body = z.object({
  locale: z.enum(["en", "fr"]),
  project: z.string().max(40).optional(),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(3000),
      }),
    )
    .min(1)
    .max(13),
});
const MAX_QUESTION = 600;

// One JSON object per line: { mode }, then { text } pieces, then { done }.
type Line = { mode: "live" | "scripted" } | { text: string } | { done: true };

export async function POST(req: Request) {
  // Only this site's own pages may use the chat.
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin")
    return Response.json({ error: "forbidden" }, { status: 403 });

  const parsed = Body.safeParse(await req.json().catch(() => null));
  const last = parsed.data?.messages.at(-1);
  if (
    !parsed.success ||
    parsed.data.messages[0].role !== "user" ||
    last?.role !== "user" ||
    last.content.length > MAX_QUESTION
  )
    return Response.json({ error: "bad request" }, { status: 400 });

  const { locale, messages } = parsed.data;
  const project = projectById(parsed.data.project ?? "");
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const enc = new TextEncoder();
  const abort = new AbortController();

  const stream = new ReadableStream({
    async start(ctrl) {
      const send = (l: Line) => {
        if (!abort.signal.aborted)
          ctrl.enqueue(enc.encode(`${JSON.stringify(l)}\n`));
      };
      let live = false;
      if (allow(ip)) {
        try {
          const reply = new Anthropic({
            maxRetries: 1,
            timeout: 40_000,
          }).beta.messages.stream(
            {
              model: MODEL,
              max_tokens: 2000,
              output_config: { effort: "low" },
              ...FALLBACK,
              system: [
                {
                  type: "text",
                  text: SYSTEM,
                  cache_control: { type: "ephemeral" },
                },
                {
                  type: "text",
                  text: `The visitor is on the ${locale === "fr" ? "French" : "English"} version of the site${project ? `, reading the page of the project "${project.id}"` : ""}.${locale === "fr" ? " Project and contact links start with /fr here, for example /fr/projects/mbse. /work-with-me exists in English only." : ""}`,
                },
              ],
              messages,
            },
            { signal: abort.signal },
          );
          for await (const e of reply) {
            if (
              e.type === "content_block_delta" &&
              e.delta.type === "text_delta"
            ) {
              if (!live) send({ mode: "live" });
              live = true;
              send({ text: e.delta.text });
            }
          }
        } catch (e) {
          if (!abort.signal.aborted)
            console.error(
              "assistant:",
              e instanceof Anthropic.APIError
                ? `API error ${e.status ?? ""}`
                : e instanceof Error
                  ? e.message.split("\n")[0]
                  : "unknown error",
            );
        }
      }
      if (!live) {
        send({ mode: "scripted" });
        send({ text: scriptedAnswer(last.content, locale, project?.id) });
      }
      send({ done: true });
      if (!abort.signal.aborted) ctrl.close();
    },
    cancel() {
      abort.abort();
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
