# Hydrogen template: Skeleton

Hydrogen is Shopify’s stack for headless commerce. Hydrogen is designed to dovetail with [Remix](https://remix.run/), Shopify’s full stack web framework. This template contains a **minimal setup** of components, queries and tooling to get started with Hydrogen.

[Check out Hydrogen docs](https://shopify.dev/custom-storefronts/hydrogen)
[Get familiar with Remix](https://remix.run/docs/en/v1)

## What's included

- Remix
- Hydrogen
- Oxygen
- Vite
- Shopify CLI
- ESLint
- Prettier
- GraphQL generator
- TypeScript and JavaScript flavors
- Minimal setup of components and routes

## Getting started

**Requirements:**

- Node.js version 18.0.0 or higher

```bash
npm create @shopify/hydrogen@latest
```

## Building for production

```bash
npm run build
```

## Local development

```bash
npm run dev
```

If you expose your local dev server via ngrok (or a similar tunnel) and open the tunnel's hostname on a device, Vite may block the request unless the host is allowlisted. Before running the dev server, export the ngrok hostname into `NGROK_HOST` so the config picks it up:

```bash
export NGROK_HOST="uncrumpled-steffanie-unsurnamed.ngrok-free.dev"
npm run dev
```

You can also allow multiple hosts via `ALLOWED_HOSTS` (comma-separated):

```bash
export ALLOWED_HOSTS="host1.ngrok-free.dev,host2.ngrok-free.dev"
npm run dev
```

Staging environment added 

## Setup for using Customer Account API (`/account` section)

Follow step 1 and 2 of <https://shopify.dev/docs/custom-storefronts/building-with-the-customer-account-api/hydrogen#step-1-set-up-a-public-domain-for-local-development>
