# Bechedaw.com frontend

The Bechedaw frontend is a Next.js 16 App Router application built with
TypeScript and Tailwind CSS for a Bangladesh-based second-hand marketplace.
The homepage fetches public categories and active listings from the Bechedaw
backend on the server, with BDT pricing and URL-driven search, filters, sorting,
and pagination. If the API is unavailable or returns an invalid response, the
homepage clearly labels and displays the existing sample data instead.

Authentication and listing detail pages are not implemented.

## Requirements

- Node.js 24
- npm

## Getting started

```bash
npm install
```

Set the public backend API origin in the environment used to build and run the
frontend:

```text
NEXT_PUBLIC_API_URL=http://localhost:4000
```

Then start the frontend:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The homepage requests `GET /api/categories?limit=50` and
`GET /api/listings?page=1&pageSize=8&sort=newest`. Search, category, condition,
sort, and page selections are encoded in the homepage URL and sent to the
listings endpoint. Set `NEXT_PUBLIC_API_URL` before `npm run build`; Next.js
inlines public environment variables at build time.

## Project structure

```text
src/
  app/
    layout.tsx          Root layout, site metadata, and shared footer
    page.tsx            Landing page and server-rendered marketplace API views
    globals.css         Responsive visual styles and accessibility states
    icon.svg            Bechedaw favicon
  components/
    layout/             Shared site header and footer
    marketplace/        Category, API listing, image, and sample product cards
  lib/
    marketplace-api.ts  Typed, validated server-side backend API client
    marketplace-data.ts Explicit sample categories and products for fallback
  types/
    marketplace.ts      Sample category and product types
    marketplace-api.ts  Separate backend API response types
```

The API client validates response shapes, uses a bounded request timeout, and
does not expose backend error details. Marketplace cards are display-only
because listing detail routes do not exist. During API requests, the categories
and listings sections show a loading state; successful empty responses show an
empty state, while API failures show a clearly identified sample-data fallback.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Check TypeScript without emitting files |

