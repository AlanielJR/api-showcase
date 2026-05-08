import { type NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

const bodySchema = z.object({
  text: z.string().min(50, "text must be at least 50 characters").max(50000),
  maxLength: z.number().int().min(10).max(500).optional().default(100),
  language: z.string().max(50).optional().default("English"),
});

export async function POST(request: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { error: "Service Unavailable", details: "ANTHROPIC_API_KEY is not configured" },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Bad Request", details: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Bad Request", details: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { text, maxLength, language } = parsed.data;
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const model = process.env.ANTHROPIC_MODEL ?? "claude-haiku-4-5-20251001";

  const prompt = `Summarize the following text in ${language} in approximately ${maxLength} words. Return only the summary, no preamble.\n\nText:\n${text}`;

  const aiResponse = await client.messages.create({
    model,
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });

  const textBlock = aiResponse.content.find((b) => b.type === "text");
  const summary = textBlock?.type === "text" ? textBlock.text.trim() : "";
  const wordCount = summary.split(/\s+/).filter(Boolean).length;

  return Response.json({
    summary,
    wordCount,
    model: aiResponse.model,
  });
}
