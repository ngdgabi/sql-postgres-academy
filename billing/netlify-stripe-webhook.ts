import Stripe from "stripe";
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", { apiVersion: "2025-02-24.acacia" });
export default async (req: Request): Promise<Response> => {
  const sig = req.headers.get("stripe-signature") || "";
  const raw = await req.text();
  try {
    const event = stripe.webhooks.constructEvent(raw, sig, process.env.STRIPE_WEBHOOK_SECRET || "");
    console.info("[sql-postgres-academy] Stripe event:", event.type);
    return new Response(JSON.stringify({ received: true }), { status: 200 });
  } catch (err) {
    return new Response((err as Error).message, { status: 400 });
  }
};
