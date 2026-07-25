# DevOps & Deployment Guide: DONATO

This document outlines the configuration, database management, container orchestration, and continuous integration pipeline for running the **DONATO** Marketplace in production.

---

## 📋 Environment Variables

A template of configuration variables is stored in your workspace `.env` file. These parameters should be loaded into your host environment (e.g. Vercel Console, Docker secrets, or system configs):

| Variable | Description | Production Recommended Value |
| :--- | :--- | :--- |
| `DATABASE_URL` | Prisma Neon PostgreSQL connection string | Neon connection string with SSL pooling enabled |
| `JWT_SECRET` | Secret key used to sign session cookies | Cryptographically random 64-character hash |
| `NEXTAUTH_SECRET` | Encryption key for NextAuth sessions | Cryptographically random 64-character hash |
| `NEXTAUTH_URL` | Base URL of the web server deployment | e.g. `https://donato-marketplace.com` |
| `STRIPE_SECRET_KEY` | Private merchant key for Stripe Checkout | Retrieve from Stripe Dashboard |
| `RAZORPAY_KEY_ID` | Public merchant client ID for Razorpay | Retrieve from Razorpay Dashboard |
| `RAZORPAY_KEY_SECRET` | Private secret key for Razorpay Webhooks | Retrieve from Razorpay Dashboard |

---

## 🐋 Docker Orchestration

We provide a multi-stage production Dockerfile and a local `docker-compose.yml` service wrapper.

### Local Container Launch
To spin up a local PostgreSQL database alongside a production-optimized build of the Next.js application, run:
```bash
docker-compose up --build
```
This command compiles static pages, generates Prisma TypeScript clients inside the container volume, and exposes the app at `http://localhost:3000`.

---

## 🗄️ Database Migrations

DONATO utilizes **Prisma ORM** for database mapping.

### Local Schema Sync
To push the schema structure to a database without creating migration history logs (great for rapid prototyping):
```bash
npx prisma db push
```

### Production Migrations
For production database tracking, generate and apply SQL migrations:
```bash
npx prisma migrate dev --name init_donato_schema
```
This writes the schema state to `prisma/migrations` and builds the matching database structures.

### Running Data Seeds
To seed the database with core plans, categories, badges, and simulated transactions:
```bash
npx tsx prisma/seed.ts
```

---

## 🚀 Deployment Platforms

### Vercel Deployment
1. Connect your GitHub repository to Vercel.
2. Select **Next.js** as the Framework Preset.
3. Configure the environment variables list in Vercel Settings.
4. Input the following Build command override to run Prisma client generation during building:
   ```bash
   npx prisma generate && next build
   ```
5. Deploy.

### Neon PostgreSQL Setup
1. Log in to Neon Console and create a Postgres project.
2. Copy the connection string.
3. Replace the `DATABASE_URL` variable in your production host environment.
4. Trigger migrations using Prisma CLI command to apply schema tables to Neon.
