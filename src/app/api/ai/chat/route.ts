import { type NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

const bodySchema = z.object({
  message: z.string().min(1, "message is required").max(10000),
  system: z.string().max(2000).optional(),
  maxTokens: z.number().int().min(1).max(4096).optional().default(1024),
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

  const { message, system, maxTokens } = parsed.data;
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const model = process.env.ANTHROPIC_MODEL ?? "claude-haiku-4-5-20251001";

  const aiResponse = await client.messages.create({
    model,
    max_tokens: maxTokens,
    system: system ?? "You are a helpful, concise assistant.",
    messages: [{ role: "user", content: message }],
  });

  const textBlock = aiResponse.content.find((b) => b.type === "text");

  return Response.json({
    response: textBlock?.type === "text" ? textBlock.text : "",
    model: aiResponse.model,
    usage: {
      input_tokens: aiResponse.usage.input_tokens,
      output_tokens: aiResponse.usage.output_tokens,
    },
  });
}
