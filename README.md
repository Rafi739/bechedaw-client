# Bechedaw.com frontend

The Bechedaw frontend is a Next.js 16 App Router application built with
TypeScript and Tailwind CSS. It currently provides a responsive static
foundation for a Bangladesh-based second-hand marketplace. The homepage uses
local demo data with BDT prices; authentication, live listings, and backend API
integration are not implemented.

## Requirements

- Node.js 24
- npm

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

```text
src/
  app/
    layout.tsx          Root layout, site metadata, and shared footer
    page.tsx            Marketplace landing page and shared site header
    globals.css         Responsive visual styles and accessibility states
    icon.svg            Bechedaw favicon
  components/
    layout/             Shared site header and footer
    marketplace/        Reusable category and product cards
  lib/
    marketplace-data.ts Static demo categories and featured products
  types/
    marketplace.ts      Shared category and product types
```

The page links navigate to sections on the landing page. Demo product and
category cards are display-only; product details and category browsing routes
do not exist yet, so the cards do not pretend to be interactive.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Check TypeScript without emitting files |

