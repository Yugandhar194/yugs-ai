import { NextRequest } from "next/server";
import { getAnthropicClient, YUGS_AI_SYSTEM_PROMPT } from "@/lib/ai/anthropic";

export const runtime = "nodejs";
export const maxDuration = 60;

type ChatMessage = { role: "user" | "assistant"; content: string };

const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 6_000;
const MAX_TOTAL_LENGTH = 18_000;

function isGreeting(text: string) {
  // Handle natural first-contact greetings with or without the product name.
  // Longer messages such as "hey, can you debug this?" should go to Claude.
  return /^(?:(?:hi|hello|hey|hiya|yo)(?:[,!\\s]+(?:there|yugs(?:\\s+ai)?))?|good\\s+(?:morning|afternoon|evening))(?:[!.\\s]*)$/i.test(text.trim());
}
function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: NextRequest) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return jsonError("Please send a valid chat request.", 400);
  }

  if (
    !payload ||
    typeof payload !== "object" ||
    !("messages" in payload) ||
    !Array.isArray(payload.messages)
  ) {
    return jsonError("A messages array is required.", 400);
  }

  const rawMessages = payload.messages as unknown[];
  if (rawMessages.length === 0 || rawMessages.length > MAX_MESSAGES) {
    return jsonError(`Send between 1 and ${MAX_MESSAGES} messages.`, 400);
  }

  const messages: ChatMessage[] = [];
  for (const item of rawMessages) {
    if (
      !item ||
      typeof item !== "object" ||
      !("role" in item) ||
      !("content" in item) ||
      (item.role !== "user" && item.role !== "assistant") ||
      typeof item.content !== "string" ||
      item.content.trim().length === 0 ||
      item.content.length > MAX_MESSAGE_LENGTH
    ) {
      return jsonError("Each message must have a valid role and text content.", 400);
    }
    messages.push({ role: item.role, content: item.content.trim() });
  }

  const totalLength = messages.reduce((sum, message) => sum + message.content.length, 0);
  if (totalLength > MAX_TOTAL_LENGTH) {
    return jsonError("This conversation is too long. Start a new conversation to continue.", 413);
  }

  const latestUserMessage = [...messages].reverse().find((message) => message.role === "user");
  if (!latestUserMessage) {
    return jsonError("Please send a user message.", 400);
  }

  if (isGreeting(latestUserMessage.content)) {
    return new Response(
      "Hello! I'm Yugs AI — your personal universal intelligence. I'm here and ready to help you think, plan, learn, build, research, and work through ideas. What would you like to tackle first?",
      { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } },
    );
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return jsonError("Claude isn't configured yet. Add ANTHROPIC_API_KEY to your local environment and restart the app.", 503);
  }

  try {
    const anthropic = getAnthropicClient();
    const stream = anthropic.messages.stream({
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
      max_tokens: 2_048,
      system: YUGS_AI_SYSTEM_PROMPT,
      messages,
    });

    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
              controller.enqueue(encoder.encode(event.delta.text));
            }
          }
          controller.close();
        } catch (error) {
          console.error("Yugs AI stream failed:", error);
          controller.enqueue(encoder.encode("\n\n[ Yugs AI couldn't finish that response. Please try again. ]"));
          controller.close();
        }
      },
      cancel() {
        stream.controller.abort();
      },
    });

    return new Response(body, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Yugs AI request failed:", error);
    return jsonError("Yugs AI couldn't connect to Claude. Check your API configuration and try again.", 502);
  }
}
