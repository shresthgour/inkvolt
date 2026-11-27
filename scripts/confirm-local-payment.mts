/**
 * Local dev helper: checks Stripe for a genuinely paid Checkout Session on an unpaid (`quote`)
 * order and delivers a signed `checkout.session.completed` webhook to localhost:3000.
 * (Needed on localhost when Stripe CLI `stripe listen` is not running.)
 *
 * Usage:
 *   npm run stripe:sync -- DH-2026-000003
 *   npm run stripe:sync                   # syncs the latest awaiting-payment order
 */
import { randomUUID } from "node:crypto";

import { createClient } from "@supabase/supabase-js";
import Stripe from "stripe";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseSecret = process.env.SUPABASE_SECRET_KEY;
const stripeSecret = process.env.STRIPE_SECRET_KEY;
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
const appUrl = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
const targetOrderNumber = process.argv[2];

if (!supabaseUrl || !supabaseSecret || !stripeSecret || !webhookSecret) {
  console.error(
    "Missing env vars. Ensure NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, STRIPE_SECRET_KEY, and STRIPE_WEBHOOK_SECRET are set in .env",
  );
  process.exit(1);
}

const db = createClient(supabaseUrl, supabaseSecret, { auth: { persistSession: false } });
const stripe = new Stripe(stripeSecret);

async function main() {
  type OrderRow = {
    id: string;
    order_number: string;
    status: string;
    currency: string;
    total_gross_minor: number;
    checkout_session_id: string | null;
  };

  const base = db
    .from("orders")
    .select("id, order_number, status, currency, total_gross_minor, checkout_session_id");

  const { data: rows, error } = targetOrderNumber
    ? await base.eq("order_number", targetOrderNumber).limit(1).returns<OrderRow[]>()
    : await base
        .eq("status", "quote")
        .not("checkout_session_id", "is", null)
        .order("created_at", { ascending: false })
        .limit(1)
        .returns<OrderRow[]>();

  if (error) throw error;
  const order = rows?.[0];

  if (!order) {
    console.error(
      targetOrderNumber
        ? `Order ${targetOrderNumber} not found.`
        : "No awaiting-payment (quote) orders with a checkout session found.",
    );
    process.exit(1);
  }

  if (order.status !== "quote") {
    console.log(`Order ${order.order_number} is already in status "${order.status}".`);
    return;
  }

  if (!order.checkout_session_id) {
    console.error(`Order ${order.order_number} has no checkout_session_id yet.`);
    process.exit(1);
  }

  console.log(`Checking Stripe session ${order.checkout_session_id} for ${order.order_number}...`);
  const session = await stripe.checkout.sessions.retrieve(order.checkout_session_id);

  if (session.payment_status !== "paid") {
    console.error(
      `Stripe reports payment_status="${session.payment_status}" (not paid yet). Complete payment on Stripe first.`,
    );
    process.exit(1);
  }

  const eventId = `evt_local_${randomUUID()}`;
  const payload = JSON.stringify({
    id: eventId,
    object: "event",
    type: "checkout.session.completed",
    data: {
      object: {
        id: session.id,
        object: "checkout.session",
        payment_status: session.payment_status,
        amount_total: session.amount_total ?? order.total_gross_minor,
        currency: (session.currency ?? order.currency).toLowerCase(),
        client_reference_id: order.id,
        metadata: { order_id: order.id, order_number: order.order_number },
        payment_intent:
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : (session.payment_intent?.id ?? `pi_local_${eventId}`),
        customer_details: session.customer_details ?? null,
      },
    },
  });

  const signature = Stripe.webhooks.generateTestHeaderString({
    payload,
    secret: webhookSecret!,
  });

  const webhookUrl = `${appUrl}/api/v1/webhooks/stripe`;
  console.log(`Sending signed webhook to ${webhookUrl}...`);
  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "stripe-signature": signature,
    },
    body: payload,
  });

  const body = await res.text();
  if (!res.ok) {
    console.error(`Webhook failed (${res.status}): ${body}`);
    process.exit(1);
  }

  console.log(`Success (${res.status}): ${body}`);
  console.log(`Refresh ${order.order_number} in your browser — it should now be paid with Proof v1 generating!`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
