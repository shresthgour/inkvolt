/**
 * Test SMTP connection and send a test email.
 *
 * Usage:
 *   node --env-file=.env scripts/test-smtp.mts [recipient-email]
 */
import nodemailer from "nodemailer";

const host = process.env.SMTP_HOST;
const port = Number(process.env.SMTP_PORT ?? 587);
const user = process.env.SMTP_USER;
const pass = process.env.SMTP_PASS;
const from = process.env.EMAIL_FROM ?? "INKVOLT <no-reply@localhost>";
const to = process.argv[2] || user;

console.log("--- SMTP Configuration Check ---");
console.log(`Host:    ${host || "(not set)"}`);
console.log(`Port:    ${port}`);
console.log(`User:    ${user || "(not set)"}`);
console.log(`Pass:    ${pass ? "****** (present)" : "(not set)"}`);
console.log(`From:    ${from}`);
console.log(`To:      ${to || "(not set)"}`);
console.log("--------------------------------");

if (!host) {
  console.error("Error: SMTP_HOST is not set in your .env file.");
  process.exit(1);
}

if (!to) {
  console.error("Error: Please provide a recipient email address as an argument:");
  console.error("  node --env-file=.env scripts/test-smtp.mts you@example.com");
  process.exit(1);
}

const transporter = nodemailer.createTransport({
  host,
  port,
  secure: port === 465,
  auth: user ? { user, pass: pass ?? "" } : undefined,
  connectionTimeout: 10_000,
});

async function main() {
  try {
    console.log(`\n1. Verifying SMTP connection to ${host}:${port}...`);
    await transporter.verify();
    console.log("   Connection and authentication successful!");

    console.log(`\n2. Sending test email to ${to}...`);
    const info = await transporter.sendMail({
      from,
      to,
      subject: "INKVOLT SMTP Test Email",
      text: "Success! Your SMTP configuration is working properly.",
      html: `
        <div style="font-family: sans-serif; padding: 20px; background: #f4f2ed; color: #121212;">
          <h2 style="color: #6320ee;">SMTP Configuration Verified</h2>
          <p>Your SMTP credentials configured in <code>.env</code> are working correctly.</p>
          <hr style="border: 0; border-top: 1px solid #ccc; margin: 20px 0;" />
          <p style="font-size: 12px; color: #666;">Sent from INKVOLT test script</p>
        </div>
      `,
    });

    console.log("   Email sent successfully!");
    console.log(`   Message ID: ${info.messageId}`);
    if (info.response) {
      console.log(`   Server Response: ${info.response}`);
    }
    console.log("\nAll checks passed! Check your inbox (or spam folder).");
  } catch (error: unknown) {
    const err = error as { code?: string; message?: string; response?: string };
    console.error("\nSMTP Test Failed!");
    console.error(`Error code: ${err.code || "UNKNOWN"}`);
    console.error(`Message:    ${err.message ?? String(error)}`);
    if (err.response) {
      console.error(`Response:   ${err.response}`);
    }
    process.exit(1);
  }
}

main();
