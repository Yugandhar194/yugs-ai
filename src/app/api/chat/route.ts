import { NextRequest } from "next/server";
import { getAnthropicClient, YUGS_AI_SYSTEM_PROMPT } from "@/lib/ai/anthropic";

export const runtime = "nodejs";
export const maxDuration = 60;

type ChatMessage = { role: "user" | "assistant"; content: string };
type AgentArtifact = { name: string; kind: "code" | "data" | "image"; language?: string; content: string };

const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 6_000;
const MAX_TOTAL_LENGTH = 18_000;

function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

function isGreeting(text: string) {
  return /^(hi|hello|hey|good\s+(morning|afternoon|evening))[\s,!.]*$/i.test(text.trim()) ||
    /^((hi|hello|hey)[,\s]+yugs[\s-]*ai)[!.]*$/i.test(text.trim());
}

function classifyIntent(text: string) {
  const value = text.toLowerCase();
  if (/(\b(generate|create|draw|make|design)\b.*\b(image|picture|logo|illustration|svg|icon|poster|diagram)\b|\b(image|picture|logo|illustration|svg|icon|poster|diagram)\b.*\b(generate|create|draw|make|design)\b)/.test(value)) return "image";
  if (/```|\b(write|build|implement|debug|fix|refactor|code|program|function|api)\b/.test(value)) return "code";
  if (/(\bcsv\b|\bjson\b|\bdata\b|\banaly[s]?e\b|\btable\b|\bspreadsheet\b)/.test(value)) return "data";
  if (/(\bresearch\b|\bplan\b|\bcompare\b|\bstrategy\b|\bbrief\b|\breview\b)/.test(value)) return "planning";
  return "general";
}

function getPlan(intent: string) {
  const plans: Record<string, string[]> = {
    image: ["Interpret the visual brief", "Create an editable SVG deliverable", "Self-check structure and readability"],
    code: ["Understand the implementation requirements", "Produce a focused solution", "Review it for obvious issues"],
    data: ["Identify the data shape and desired output", "Transform or analyze the request", "Validate the result format"],
    planning: ["Frame the objective", "Identify assumptions and options", "Sequence practical next steps"],
    general: ["Understand the request", "Reason through the best response", "Present a useful, actionable answer"],
  };
  return plans[intent] ?? plans.general;
}

function sanitizeSvg(svg: string) {
  return svg
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/\s(on\w+)\s*=\s*(["'])[^"']*\2/gi, "")
    .replace(/\s(href)\s*=\s*(["'])javascript:[^"']*\2/gi, "")
    .replace(/<\?xml[\s\S]*?\?>/gi, "");
}

function extractArtifacts(intent: string, text: string): AgentArtifact[] {
  const artifacts: AgentArtifact[] = [];
  const fencePattern = /```([a-z0-9_-]+)?\r?\n([\s\S]*?)```/gi;
  let match: RegExpExecArray | null;
  let index = 0;
  while ((match = fencePattern.exec(text)) && artifacts.length < 8) {
    const language = (match[1] || "text").toLowerCase();
    const content = match[2].trim();
    if (!content) continue;
    if (language === "svg" || (content.startsWith("<svg") && content.endsWith("</svg>"))) {
      artifacts.push({ name: `generated-image-${++index}.svg`, kind: "image", language: "svg", content: sanitizeSvg(content) });
    } else if (["json", "csv", "tsv"].includes(language)) {
      artifacts.push({ name: `generated-data-${++index}.${language}`, kind: "data", language, content });
    } else {
      const extension = ({ typescript: "ts", tsx: "tsx", javascript: "js", jsx: "jsx", python: "py", shell: "sh", bash: "sh", html: "html", css: "css", sql: "sql", markdown: "md" } as Record<string, string>)[language] || "txt";
      artifacts.push({ name: `generated-code-${++index}.${extension}`, kind: "code", language, content });
    }
  }
  if (intent === "image" && artifacts.every((artifact) => artifact.kind !== "image")) {
    const svgMatch = text.match(/<svg[\s\S]*?<\/svg>/i);
    if (svgMatch) artifacts.push({ name: "generated-image.svg", kind: "image", language: "svg", content: sanitizeSvg(svgMatch[0]) });
  }
  return artifacts;
}

export async function POST(request: NextRequest) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonError("Please send a valid agent request.", 400);
  }
  if (!payload || typeof payload !== "object" || !("messages" in payload) || !Array.isArray(payload.messages)) {
    return jsonError("A messages array is required.", 400);
  }

  const rawMessages = payload.messages as unknown[];
  if (rawMessages.length === 0 || rawMessages.length > MAX_MESSAGES) {
    return jsonError(`Send between 1 and ${MAX_MESSAGES} messages.`, 400);
  }

  const messages: ChatMessage[] = [];
  for (const item of rawMessages) {
    if (
      !item || typeof item !== "object" || !("role" in item) || !("content" in item) ||
      (item.role !== "user" && item.role !== "assistant") ||
      typeof item.content !== "string" || item.content.trim().length === 0 || item.content.length > MAX_MESSAGE_LENGTH
    ) {
      return jsonError("Each message must have a valid role and text content.", 400);
    }
    messages.push({ role: item.role, content: item.content.trim() });
  }

  const totalLength = messages.reduce((sum, message) => sum + message.content.length, 0);
  if (totalLength > MAX_TOTAL_LENGTH) return jsonError("This conversation is too long. Start a new conversation to continue.", 413);

  const latestUserMessage = [...messages].reverse().find((message) => message.role === "user");
  if (!latestUserMessage) return jsonError("Please send a user message.", 400);

  if (isGreeting(latestUserMessage.content)) {
    return Response.json({
      intent: "general", plan: getPlan("general"),
      response: "Hello! I'm Yugs AI, ready to help. Give me an objective—research, planning, code, data, text, or an image brief—and I'll structure the work and produce a result.",
      artifacts: [], verified: true,
    });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return jsonError("Claude isn't configured yet. Add ANTHROPIC_API_KEY to your local environment and restart the app.", 503);
  }

  try {
    const intent = classifyIntent(latestUserMessage.content);
    const imageInstruction = intent === "image"
      ? "\nIMAGE MODE: The user wants an image/diagram. Produce a brief explanation and then a complete, accessible SVG in a ```svg code fence. Keep the SVG self-contained, avoid scripts and external resources, and use 1200x800 viewBox unless another size is essential."
      : "";
    const anthropic = getAnthropicClient();
    const result = await anthropic.messages.create({
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5",
      max_tokens: 3_200,
      system: `${YUGS_AI_SYSTEM_PROMPT}\nAGENT MODE:\n- Solve directly and do not claim to have used tools or accessed data that were not provided.\n- For code/data requests, return self-contained deliverables in labeled code fences.\n- Separate assumptions from verified conclusions.\n- End with one concise next step or verification point.${imageInstruction}`,
      messages,
    });
    const text = result.content
      .filter((block): block is Extract<typeof result.content[number], { type: "text" }> => block.type === "text")
      .map((block) => block.text)
      .join("\n");
    if (!text.trim()) return jsonError("The model returned an empty response. Please try again.", 502);

    return Response.json({
      intent, plan: getPlan(intent), response: text,
      artifacts: extractArtifacts(intent, text), verified: false,
      usage: { inputTokens: result.usage.input_tokens, outputTokens: result.usage.output_tokens },
    });
  } catch (error) {
    console.error("Yugs AI agent request failed:", error);
    return jsonError("Yugs AI couldn't connect to Claude. Check your API configuration and try again.", 502);
  }
}
