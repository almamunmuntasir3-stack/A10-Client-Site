# Notunbazar — Client (`A10 CLIENT/client`)

Next.js 16 App Router frontend for the Notunbazar community marketplace.
Better Auth (MongoDB adapter + JWT plugin) lives only here; all marketplace
data comes from the Express server in `A10 SERVER/server site`.

## Run

```bash
cp .env.example .env   # fill MONGODB_URI, BETTER_AUTH_SECRET, Google keys
npm install
npm run dev            # http://localhost:3000
```

Also run the server (`A10 SERVER/server site`, `npm run dev`, port 8000).
`NEXT_PUBLIC_API_BASE_URL` must point at it.

## Key env

- `MONGODB_DATABASE` must match the server's `DB_NAME`.
- `BETTER_AUTH_URL` must be this frontend's own origin (never the API URL).
- `JWT_AUDIENCE=bechedaw-api` must match the server's `AUTH_AUDIENCE`.

## Verify

```bash
npm run lint
npm run build
```

Routes: `/`, `/listings`, `/listings/[id]`, `/categories`, `/about`,
`/contact`, `/login`, `/signup`, and role dashboards under
`/dashboard/user`, `/dashboard/seller`, `/dashboard/admin`.
See `../../PROJECT_CONTEXT.md` for architecture and the full API map.
