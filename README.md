# ChooChoo Chilli

**🌶️ Live: [choochoochilli.com](https://choochoochilli.com)** — a production e-commerce storefront I built, deployed, and operate end-to-end (Next.js 15 → AWS Amplify, real orders and customers).

ChooChoo Chilli is a family-run Singapore storefront for chilli jars, bento sets, catering enquiries, and simple order capture. This repo is the production-facing Next.js app behind `choochoochilli.com`.

## What this project shows

- Product thinking for a small business storefront
- Order-flow design for older and less technical customers
- Practical content and visual updates that can be requested by family members
- A clean deployment path from local development to GitHub and AWS Amplify
- Basic operational discipline around orders, enquiries, and admin updates

## Live surfaces

- Public site: `https://choochoochilli.com`
- Amplify preview / deploy target: `main.d1neisrri1fte7.amplifyapp.com`
- Local development: `http://localhost:3000`
- Admin console: `http://localhost:3000/admin`

## Stack

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- PostgreSQL
- AWS Amplify
- Telegram-based request routing and approval for updates

## Main routes

- `/` Home page
- `/menu` Food gallery and browsing
- `/products` Chilli jar product catalog
- `/cart` Basket and checkout flow
- `/catering` Catering enquiry flow
- `/admin` Admin console for orders, enquiries, inventory, and fulfilment

## Key features

- Chilli jar catalogue with small and large sizing
- Separate treatment for Thai chilli and sambal chilli visuals
- Bento set ordering with product grouping and quantities
- Catering enquiry flow with PDF menu support
- Cart flow designed around a simple order-first, pay-later process
- Delivery and self-collection handling
- Admin tables for orders, enquiries, and fulfilment tracking
- SEO basics via `robots.ts` and `sitemap.ts`

## Visual snapshots

These are representative assets from the storefront so the repo immediately shows what was built.

![Food gallery snapshot](./public/menu/hero-pen-cai.jpeg)

![Chilli jars snapshot](./public/menu/chilli-jars.jpeg)

![Bento set snapshot](./public/menu/bento-set-a.jpeg)

![Social preview](./public/social/facebook-preview.jpg)

## Architecture

The site is a storefront front-end with a small operational backend shape:

- Next.js app routes render the public storefront and admin pages
- PostgreSQL stores business data such as products, orders, enquiries, and updates
- AWS Amplify hosts the production build
- GitHub is the source of truth for code changes
- Telegram is used for family-facing requests, clarification, and approvals

```mermaid
flowchart LR
  A[Customer / Family Request] --> B[ChooChoo Chilli Next.js App]
  B --> C[Storefront Pages]
  B --> D[Admin Console]
  B --> E[PostgreSQL]
  B --> F[AWS Amplify]
  B --> G[GitHub]
  H[Telegram] --> A
  H --> I[Clarify / Approve / Request Changes]
  I --> B
```

### How the system is used

- Customers browse products, choose delivery or self-collection, and submit orders without being forced into payment first.
- Family members can request content, pricing, and visual edits through Telegram.
- Risky changes are gated before checkout, order, or deployment changes go live.
- GitHub holds the source, and AWS Amplify deploys the production build after push.

## Request workflow

1. Family member sends a change request.
2. The request is clarified if anything is ambiguous.
3. The change is implemented locally in the repo.
4. The result is tested on localhost.
5. The change is committed and pushed to GitHub.
6. AWS Amplify picks up the push and redeploys.
7. The live site is verified after deployment.

For risky changes, approval is required before anything that affects checkout, orders, payments, delivery rules, database data, or deployment settings.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` after the dev server starts.

## Useful scripts

- `npm run dev` - start the local dev server
- `npm run build` - build for production
- `npm run start` - run the production build locally
- `npm run typecheck` - run TypeScript checks

## Environment notes

This app depends on external services and secrets for production behaviour. Keep credentials out of the repo and configure them in your local environment or deployment provider.

## Suggested next additions

- Add screenshots for home, menu, cart, and admin pages
- Add a short architecture diagram
- Add a changelog section for visible releases
- Add a "Why this project matters" section tailored for recruiter review
