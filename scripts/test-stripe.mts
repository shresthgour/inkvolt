/**
 * Test Stripe configuration by creating a test Checkout Session.
 *
 * Usage:
 *   npm run test:stripe
 *   node --env-file=.env scripts/test-stripe.mts
 */
import Stripe from "stripe";

const secretKey = process.env.STRIPE_SECRET_KEY;
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
const appUrl = process.env.APP_URL;

console.log("--- Stripe Configuration Check ---");
console.log(
  `STRIPE_SECRET_KEY:     ${secretKey ? `${secretKey.slice(0, 8)}... (${secretKey.length} chars)` : "(not set)"}`,
);
console.log(
  `STRIPE_WEBHOOK_SECRET: ${webhookSecret ? `${webhookSecret.slice(0, 8)}... (${webhookSecret.length} chars)` : "(not set)"}`,
);
console.log(`APP_URL:               ${appUrl || "(not set)"}`);
console.log("----------------------------------");

if (!secretKey) {
  console.error("Error: STRIPE_SECRET_KEY is not set in .env");
  process.exit(1);
}
if (secretKey.startsWith("pk_")) {
  console.error("Error: You used a publishable key (pk_...). STRIPE_SECRET_KEY must be a secret key (sk_test_...).");
  process.exit(1);
}
if (secretKey.startsWith("sk_live_") && process.env.ALLOW_LIVE_PAYMENTS !== "true") {
  console.error("Error: Live keys (sk_live_...) are blocked unless ALLOW_LIVE_PAYMENTS=true. Use sk_test_... instead.");
  process.exit(1);
}
if (!appUrl) {
  console.error("Error: APP_URL is not set in .env (e.g. APP_URL=http://localhost:3000)");
  process.exit(1);
}

const resolvedAppUrl = appUrl.replace(/\/$/, "");
const stripe = new Stripe(secretKey, { maxNetworkRetries: 2, timeout: 20_000 });

async function main() {
  try {
    console.log("\n1. Creating a test Stripe Checkout session (₹500.00 INR)...");
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "inr",
            unit_amount: 50000,
            product_data: { name: "INKVOLT Stripe Diagnostic Test" },
          },
        },
      ],
      success_url: `${resolvedAppUrl}/account?checkout=success`,
      cancel_url: `${resolvedAppUrl}/?checkout=cancelled`,
    });

    console.log("   Success! Checkout session created.");
    console.log(`   Session ID: ${session.id}`);
    console.log(`   URL:        ${session.url}`);

    // Expire immediately so we don't leave a dangling open session.
    await stripe.checkout.sessions.expire(session.id);
    console.log("\nAll Stripe API checks passed!");
  } catch (error: unknown) {
    const err = error as { type?: string; code?: string; message?: string; param?: string };
    console.error("\nStripe Test Failed!");
    console.error(`Type:    ${err.type ?? "unknown"}`);
    console.error(`Code:    ${err.code ?? "unknown"}`);
    if (err.param) console.error(`Param:   ${err.param}`);
    console.error(`Message: ${err.message ?? String(error)}`);
    process.exit(1);
  }
}

main();
