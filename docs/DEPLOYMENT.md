# Deployment

## Build

```bash
npm ci
npm run build
```

`npm run build` does two things:

1. `vite build` → static frontend assets in `dist/`
2. `esbuild server.ts` → bundled server in `dist/server.cjs` (Node packages externalized)

## Run in production

```bash
NODE_ENV=production node dist/server.cjs
```

The server listens on `0.0.0.0:3000` and serves `dist/` plus the `/api/*` routes. The SPA fallback route returns `dist/index.html` for non-API paths.

## Required environment variables

| Variable | Description | Default |
| --- | --- | --- |
| `NODE_ENV` | Set to `production` to serve built assets | — |
| `DB_HOST` | MySQL host | `localhost` |
| `DB_USER` | MySQL user | `root` |
| `DB_PASSWORD` | MySQL password | empty |
| `DB_NAME` | MySQL database | `cinepremium` |
| `JWT_SECRET` | Secret used to sign JWTs — **set a strong random value** | dev fallback in `server.ts` |
| `ADMIN_ID` | Admin login id | `admin` |
| `ADMIN_EMAIL` | Admin email | `admin@cinepremium.com` |
| `ADMIN_PASSWORD` | Admin password — **change in production** | dev fallback in `server.ts` |

`server.ts` loads `.env` from the working directory if present (`process.loadEnvFile`). In production, prefer injecting secrets through your platform's environment/secret manager rather than committing a `.env` file.

## Database

Apply the schema before the first start:

```bash
mysql -u root -p < database/schema.sql
```

The server seeds default movies automatically when `movies` is empty.

## Platform notes

- **Port** — the port is currently hardcoded to `3000` in `server.ts`. Most PaaS providers inject `PORT`; update `const PORT = Number(process.env.PORT) || 3000;` if your host requires it.
- **Reverse proxy** — terminate TLS at Nginx/Caddy/Cloudflare and proxy to `http://127.0.0.1:3000`.
- **Process manager** — use `systemd`, `pm2`, or a container restart policy to keep `node dist/server.cjs` alive.
- **Static images** — posters and backdrops are remote URLs (TMDB, etc.). For reliability, self-host images under `public/` and update the movie records.
- **Health check** — `GET /api/movies` is a lightweight readiness probe that also verifies the database connection.

## Security checklist

- [ ] Set strong `JWT_SECRET` and `ADMIN_PASSWORD`.
- [ ] Use a dedicated MySQL user with least privilege (not `root`).
- [ ] Restrict MySQL access to the app host.
- [ ] Serve over HTTPS only.
- [ ] Replace the simulated payment flow with a server-verified gateway integration before handling real money.
- [ ] Keep dependencies updated (Dependabot is configured in `.github/dependabot.yml`).
