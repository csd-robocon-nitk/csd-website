# Restart after git push

Steps to apply a `git pull` update to the running stack (frontend Next.js + backend Strapi CMS) and restart the PM2 processes.

## Steps

1. Pull the latest code.
```bash
git pull
```

2. Check the env files; copy from the examples if missing.
```bash
cp .env.example .env          # frontend (root)
cp backend/.env.example backend/.env
```

3. Rebuild.
Frontend (from repo root):
```bash
npm run build
```
Backend (from `backend/`):
```bash
npm run build
```

4. Restart the PM2 processes.
```bash
pm2 restart frontend strapi
```

## Env and token updates

- If the Strapi URL changed, update `NEXT_PUBLIC_STRAPI_API_URL` in the frontend `.env` (and `URL` in the backend `.env`).
- If the API token changed, update `NEXT_PUBLIC_TOKEN` in the frontend `.env` with the new custom (restricted) API token (see the deployment doc).
