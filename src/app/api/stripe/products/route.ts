import Stripe from "stripe";

export async function GET() {
  if (!process.env.STRIPE_SECRET_KEY) {
    return Response.json(
      { error: "Service Unavailable", details: "STRIPE_SECRET_KEY is not configured" },
      { status: 503 }
    );
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

  const [products, prices] = await Promise.all([
    stripe.products.list({ active: true, limit: 20 }),
    stripe.prices.list({ active: true, limit: 50 }),
  ]);

  const pricesByProduct = prices.data.reduce<Record<string, Stripe.Price[]>>((acc, price) => {
    const productId = typeof price.product === "string" ? price.product : price.product.id;
    if (!acc[productId]) acc[productId] = [];
    acc[productId].push(price);
    return acc;
  }, {});

  return Response.json({
    total: products.data.length,
    products: products.data.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      active: p.active,
      images: p.images,
      prices: (pricesByProduct[p.id] ?? []).map((price) => ({
        id: price.id,
        currency: price.currency,
        unit_amount: price.unit_amount,
        recurring: price.recurring,
      })),
    })),
  });
}
