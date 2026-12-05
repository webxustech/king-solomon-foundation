# Deployment Guide — King Solomon Foundation (KSF)

This application runs on **Next.js 15 (App Router + TypeScript)**, **Supabase (PostgreSQL + Storage)**, **GitHub**, and **Vercel**.

---

## 1. Environment Variables (Vercel & Local `.env`)

Configure these variables in **Vercel → Project Settings → Environment Variables** (Production & Preview):

| Variable | Description |
|---|---|
| `DATABASE_URL` | Supabase **Transaction Pooler** PostgreSQL URI (port `6543`, ending in `?pgbouncer=true&connection_limit=1`) |
| `DIRECT_URL` | Supabase **Session/Direct** PostgreSQL URI (port `5432`) used by Prisma CLI |
| `SUPABASE_URL` | Your Supabase project URL (`https://<project-ref>.supabase.co`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side Supabase service role key (never exposed to browser) for Admin image uploads |
| `SUPABASE_STORAGE_BUCKET` | Public Supabase Storage bucket name (`ksf-media`) |
| `APP_ENCRYPTION_KEY` | 64-char hex key for AES-256-GCM encryption of SMTP credentials in PostgreSQL |
| `NEXT_PUBLIC_SITE_URL` | Live site URL (`https://your-domain.vercel.app` or custom domain) |

---

## 2. Database Schema Push & Initial Seed

```bash
npm install
npm run db:generate
npm run db:push
npm run db:seed
```

---

## 3. Deploying Updates

Push to `main` on GitHub (`https://github.com/webxustech/king-solomon-foundation.git`):
```bash
git add .
git commit -m "Update KSF website"
git push origin main
```
Vercel automatically builds (`prisma generate && next build`) and deploys every push to `main`.

---

## 4. Admin Panel & SMTP Setup

- Sign in at `https://<your-domain>/admin/login`.
- Update your password under **Settings → Security**.
- Configure your email server (Namecheap Private Email, Zoho, Gmail App Password, etc.) under **Settings → SMTP** and verify with **Send Test Email**.
