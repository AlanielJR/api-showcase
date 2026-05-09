import { type NextRequest } from "next/server";
import Stripe from "stripe";
import { z } from "zod";

const bodySchema = z.object({
  items: z
    .array(
      z.object({
        name: z.string().min(1),
        amount: z.number().int().min(50).describe("Amount in cents (min 50)"),
        quantity: z.number().int().min(1).default(1),
        currency: z.string().length(3).default("usd"),
      })
    )
    .min(1, "At least one item is required"),
  successUrl: z.string().url().optional(),
  cancelUrl: z.string().url().optional(),
});

export async function POST(request: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY) {
    return Response.json(
      { error: "Service Unavailable", details: "STRIPE_SECRET_KEY is not configured" },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Bad Request", details: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Bad Request", details: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { items, successUrl, cancelUrl } = parsed.data;
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const origin = request.headers.get("origin") ?? "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "payment",
    line_items: items.map((item) => ({
      price_data: {
        currency: item.currency,
        unit_amount: item.amount,
        product_data: { name: item.name },
      },
      quantity: item.quantity,
    })),
    success_url: successUrl ?? `${origin}/?payment=success`,
    cancel_url: cancelUrl ?? `${origin}/?payment=cancelled`,
  });

  return Response.json({
    sessionId: session.id,
    url: session.url,
    amount_total: session.amount_total,
    currency: session.currency,
    status: session.status,
  });
}
