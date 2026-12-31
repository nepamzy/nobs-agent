import { NextRequest, NextResponse, after } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { rateLimit } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";
import { sendToFlowmint } from "@/lib/flowmint";
import { buildSiteAssistantPrompt } from "@/lib/site-assistant-knowledge";
import { siteBase } from "@/lib/email-layout";

// The website chat assistant (src/components/site-assistant.tsx). Public
// and unauthenticated, so every request costs real API credit: the limits
// below (per-IP rate, message count and length, reply length) cap what one
// visitor can spend. The conversation lives in the visitor's browser and
// is sent in full each time. The only thing stored server-side is the
// visitor's latest question and the reply (AssistantQuestion), so the owner
// can see what people actually ask in /admin/assistant. No IP address or
// account details are saved.

const MAX_MESSAGES = 40;
const MAX_MESSAGE_CHARS = 2000;

const bodySchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(MAX_MESSAGE_CHARS),
      })
    )
    .min(1)
    .max(MAX_MESSAGES)
    // It starts and ends with something the visitor wrote.
    .refine((m) => m[0].role === "user" && m[m.length - 1].role === "user"),
});

const FALLBACK_REPLY =
  `Sorry, I can't answer right now. Message us on WhatsApp, or tell us what you need at ${siteBase()}/start and we will message you.`;

// Appended after a partial reply (on a new paragraph), or sent on its own.
function fallbackText(afterPartialReply: boolean): string {
  return afterPartialReply ? `\n\n${FALLBACK_REPLY}` : FALLBACK_REPLY;
}

// Long answers plus the occasional slow API response: give the function
// room so a reply isn't cut off by the platform's default time limit.
export const maxDuration = 60;

// Built once per server instance: deterministic, so it's a stable cache
// prefix across every visitor's requests.
let systemPrompt: string | null = null;
let client: Anthropic | null = null;

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const { success } = rateLimit(`assistant:${ip}`, 20, 10 * 60_000);
  if (!success) {
    return NextResponse.json(
      { error: "That is a lot of messages. Wait a few minutes, then go on." },
      { status: 429 }
    );
  }

  let parsed;
  try {
    parsed = bodySchema.safeParse(await req.json());
  } catch {
    return NextResponse.json({ error: "The assistant could not read that. Start a new chat." }, { status: 400 });
  }
  if (!parsed.success) {
    return NextResponse.json({ error: "The assistant could not read that. Start a new chat." }, { status: 400 });
  }

  // ANTHROPIC_KEY holds the workspace-scoped key added on Dec 30; the older
  // ANTHROPIC_API_KEY (not tied to a workspace) is only a fallback.
  const apiKey = process.env.ANTHROPIC_KEY || process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error("[assistant] Missing ANTHROPIC_KEY");
    return new Response(FALLBACK_REPLY, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }

  systemPrompt ??= buildSiteAssistantPrompt();
  client ??= new Anthropic({ apiKey });
  const anthropic = client;
  const system = systemPrompt;
  const messages = parsed.data.messages;
  const question = messages[messages.length - 1].content;
  const turn = messages.filter((m) => m.role === "user").length;

  // Resolves when the reply has finished streaming, so the question can be
  // saved after the response is sent without slowing the visitor down.
  let finishLog!: (result: { reply: string; answered: boolean }) => void;
  const logged = new Promise<{ reply: string; answered: boolean }>((resolve) => {
    finishLog = resolve;
  });
  after(async () => {
    const { reply, answered } = await logged;
    try {
      await prisma.assistantQuestion.create({
        data: { question, answer: reply.slice(0, 8000) || null, answered, turn },
      });
    } catch (err) {
      console.error("[assistant] could not save question", err);
    }
    await sendToFlowmint("assistant_question", { question, answer: reply.slice(0, 8000) || null, answered, turn });
  });

  // The reply is streamed as plain text, so the visitor sees it appear
  // word by word instead of waiting for the whole answer (a full reply
  // can take several seconds). Validation and rate-limit errors above are
  // still plain JSON with a non-200 status.
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sentText = false;
      let reply = "";
      let answered = true;
      try {
        const stream = anthropic.messages.stream({
          // This is closed-book Q&A over a fixed script (see
          // site-assistant-knowledge.ts) — no reasoning, no tool use — so
          // Haiku is the right-sized model, not Opus. Thinking is
          // explicitly disabled (Haiku 5.5 allows this at effort "high" or
          // below): Opus 5.5 can't disable it at all, and the invisible
          // "thinking" phase before any visible text streams is what was
          // actually making replies feel slow, not the text generation
          // itself. Haiku 5.5 also has no server-side refusal fallback
          // (unlike Opus 5.5/Fable), so none is requested here — a refusal
          // still falls through to the FALLBACK_REPLY check below.
          model: "claude-haiku-5-5",
          max_tokens: 4000,
          thinking: { type: "disabled" },
          output_config: { effort: "low" },
          system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
          messages,
        });

        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            sentText = true;
            reply += event.delta.text;
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }

        const final = await stream.finalMessage();
        if (!sentText || final.stop_reason === "refusal") {
          answered = false;
          controller.enqueue(encoder.encode(fallbackText(sentText)));
        }
      } catch (err) {
        if (err instanceof Anthropic.RateLimitError) {
          console.error("[assistant] Anthropic rate limit", err.message);
        } else if (err instanceof Anthropic.APIError) {
          console.error(`[assistant] Anthropic API error ${err.status}`, err.message);
        } else {
          console.error("[assistant] failed", err);
        }
        answered = false;
        controller.enqueue(encoder.encode(fallbackText(sentText)));
      } finally {
        controller.close();
        finishLog({ reply, answered });
      }
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
