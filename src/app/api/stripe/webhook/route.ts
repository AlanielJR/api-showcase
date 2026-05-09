import { type NextRequest } from "next/server";
import Stripe from "stripe";

export async function POST(request: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY) {
    return Response.json(
      { error: "Service Unavailable", details: "STRIPE_SECRET_KEY is not configured" },
      { status: 503 }
    );
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;

  const body = await request.text();

  if (webhookSecret && signature) {
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch {
      return Response.json(
        { error: "Bad Request", details: "Invalid webhook signature" },
        { status: 400 }
      );
    }
  } else {
    try {
      event = JSON.parse(body) as Stripe.Event;
    } catch {
      return Response.json({ error: "Bad Request", details: "Invalid JSON" }, { status: 400 });
    }
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      console.log(`Payment completed — session: ${session.id}, amount: ${session.amount_total}`);
      break;
    }
    case "payment_intent.succeeded": {
      const intent = event.data.object as Stripe.PaymentIntent;
      console.log(`PaymentIntent succeeded: ${intent.id}`);
      break;
    }
    case "payment_intent.payment_failed": {
      const intent = event.data.object as Stripe.PaymentIntent;
      console.log(`PaymentIntent failed: ${intent.id}`);
      break;
    }
    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  return Response.json({ received: true, type: event.type });
}
