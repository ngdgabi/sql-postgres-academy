import Stripe from "stripe";
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", { apiVersion: "2025-02-24.acacia" });
export default async (req: Request): Promise<Response> => {
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  const { plan, billingCycle, email } = await req.json();
  const priceId = process.env[`STRIPE_PRICE_${plan.toUpperCase()}_${billingCycle.toUpperCase()}`] || "";
  const origin = process.env.SITE_URL || "https://ngdgabi.github.io/sql-postgres-academy";
  const session = await stripe.checkout.sessions.create({ mode: "subscription", customer_email: email || undefined, line_items: [{ price: priceId, quantity: 1 }], allow_promotion_codes: true, success_url: `${origin}/?checkout=success`, cancel_url: `${origin}/#pricing`, metadata: { academy: "sql-postgres-academy", plan, billingCycle } });
  return new Response(JSON.stringify({ url: session.url }), { status: 200, headers: { "Content-Type": "application/json" } });
};
