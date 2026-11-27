# Progress

## Status

All features in the brief are built and verified locally. Deploy to a fresh Vercel account and
Supabase project per [`DEPLOYMENT.md`](DEPLOYMENT.md) before evaluator handover.

- Brand: **INKVOLT** (INR, 18% GST)
- Database: PostgreSQL on Supabase (`ap-south-1`), daily keep-alive job so the free tier does not pause
- Hosting target: Vercel (functions pinned to `bom1` in `vercel.json`)
- Demo accounts: `customer.demo@example.com` and `admin.demo@example.com`; passwords are kept out
  of the repository and shared privately

## Delivered

- [x] Project setup: Next.js, TypeScript strict, Tailwind, shadcn/ui, ESLint, Prettier, Vitest,
      Playwright
- [x] Database: schema, row-level security, private storage, seed catalogue, generated types
- [x] Accounts: sign-up, log in and out, password reset, customer and admin roles
- [x] Storefront: six-division hub, division and product pages, gallery
- [x] Pricing engine: decimal rates, volume tiers, 18% GST, server-confirmed price API
- [x] Product configurator with shareable quotes
- [x] Print engine: design document, text fitting, print-ready PDF and PNG
- [x] Design editor: templates, text, shapes, images, print-area limits, undo, save and reopen
- [x] Artwork uploads checked by content, with previews and resolution checks
- [x] Stripe Checkout with signed webhooks, order and invoice numbers, emails
- [x] Versioned proofs with approval or change requests and an immutable approval record
- [x] Production files from the approved snapshot, with secure staff downloads
- [x] CSV personalisation: mapping, per-row checks, one proof page and print file per row, ZIP
- [x] Customer dashboard, invoices and one-click reorder
- [x] Admin console: order queue and filters, job detail, pipeline actions, archive, users
- [x] Catalogue and template management: create/edit divisions, create/edit products, create/edit
      templates and layout JSON, reports and Xero CSV export
- [x] Accessibility, responsive layout and performance checks
- [x] Security headers and CSP, rate limits, cross-tenant database tests
- [x] Documentation: README, schema, decisions, limitations, testing and results

## Next up

- Deploy to a new Vercel account and new Supabase project using [`DEPLOYMENT.md`](DEPLOYMENT.md).
- Run `pnpm test:e2e:live` and end-to-end checkout verification on the fresh hosted URL, then share
  the live URL, repository link and demo credentials privately.
- Possible follow-ups outside the brief (see [limitations](LIMITATIONS.md)): drag-and-drop admin
  template builder, CMYK output, a cart, shipping, a live Xero connection.
