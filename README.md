# <img src="https://svelte.dev/favicon.png" width="22" height="22" alt="Svelte" style="vertical-align:middle"> retail-studio

Frontend for the Retail Platform. A point-of-sale and store management interface. Connects to [retail-core-api](https://github.com/muslimalfatih/retail-core-api) for all data.

## Stack

| | |
|---|---|
| Framework | [SvelteKit 2](https://kit.svelte.dev) + [Svelte 5](https://svelte.dev) (Runes) |
| Language | TypeScript |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) |
| Components | [shadcn-svelte](https://www.shadcn-svelte.com) (via bits-ui) |
| Icons | [@lucide/svelte](https://lucide.dev) |
| Runtime | [Bun](https://bun.sh) >= 1.3.0 |
| Build tool | [Vite 7](https://vitejs.dev) |

## Prerequisites

- [Bun](https://bun.sh) >= 1.3.0
- [retail-core-api](../retail-core-api) running on `http://localhost:8080`

## Getting Started

```bash
bun install
bun run dev
```

Open [http://localhost:5173](http://localhost:5173).

The app expects the API at `http://localhost:8080` by default. Override it in `.env`:

```env
PUBLIC_API_URL=http://localhost:8080
```

## Pages

| Route | Description | Access |
|---|---|---|
| `/` | Dashboard - revenue, stock alerts, best sellers | All |
| `/pos` | Point of Sale - product grid + cart + checkout | All |
| `/products` | Product management - CRUD, pagination, search | All |
| `/categories` | Category management - CRUD | All |
| `/transactions` | Transaction history - detail view, void | All |
| `/reports` | Sales reports - daily and date range | All |
| `/users` | User management - CRUD | Owner only |

## Project Structure

```
src/
├── components/          # Layout components (Header, Sidebar)
├── lib/
│   ├── api.ts           # Typed API client (wraps fetch → retail-core-api)
│   ├── types.ts         # Shared TypeScript interfaces
│   ├── utils.ts         # Helpers (formatRupiah, formatDate, etc.)
│   ├── components/ui/   # shadcn-svelte component library
│   └── stores/
│       └── auth.svelte.ts  # Auth state (Svelte 5 runes + localStorage)
└── routes/              # SvelteKit file-based routing
```

## Auth

JWT-based. Token and user object are persisted in `localStorage` under `retail_token` and `retail_user`. The `auth` store exposes `isLoggedIn`, `isOwner`, `token`, and `user`. All API requests attach the token via `Authorization: Bearer <token>`. A 401 response clears the session and redirects to `/login`.

## Scripts

```bash
bun run dev        # Start dev server
bun run build      # Production build
bun run preview    # Preview production build
bun run check      # Svelte type-check
```
