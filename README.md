# Choo Choo Chilli

**🌶️ Live at [choochoochilli.com](https://choochoochilli.com)** — a production e-commerce storefront I
built, deployed, and operate end-to-end for my family's small-batch Singapore chilli business.
Real products, real orders, real customers.

A Next.js 15 app on AWS Amplify: a public storefront (chilli jars, bento sets, catering enquiries)
plus an admin console for orders, enquiries, inventory, and fulfilment. Checkout is order-first /
pay-later — deliberately simple for older, less technical customers, and simple for my family to run.

## What it shows
- **End-to-end ownership** — product, build, deploy, and the day-to-day running of a live store.
- **Pragmatic e-commerce** — order capture, delivery vs self-collection, catering enquiries with a
  PDF menu, PayNow.
- **An admin built for non-engineers** — my family requests content, price, and visual changes; I ship them.
- **A clean deploy path** — push to GitHub → AWS Amplify builds → live, with risky changes gated first.

## Stack
Next.js 15 · React 19 · TypeScript · Tailwind CSS · PostgreSQL · AWS Amplify · PayNow

## Routes
| Route | Purpose |
|---|---|
| `/` · `/menu` · `/products` | Storefront + chilli-jar / bento catalogue |
| `/cart` | Order-first, pay-later checkout (delivery or self-collection) |
| `/catering` | Catering enquiry flow with PDF menu |
| `/admin` | Orders, enquiries, inventory, and fulfilment console |

## A look at the store
![Chilli jars](./public/menu/chilli-jars.jpeg)
![Bento set](./public/menu/bento-set-a.jpeg)

## Architecture
```mermaid
flowchart LR
  C[Customer] --> APP[Next.js 15 app]
  APP --> SF[Storefront pages]
  APP --> ADM[Admin console]
  APP --> DB[(PostgreSQL)]
  APP --> AMP[AWS Amplify hosting]
  GH[GitHub] --> AMP
```

## Run locally
```bash
npm install
npm run dev      # http://localhost:3000   (admin at /admin)
```
Secrets (database, PayNow, admin) are read from the environment — none are committed to the repo.

---
*Built and operated by Foo Yong Long.*
