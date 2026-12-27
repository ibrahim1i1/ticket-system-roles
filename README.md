# Ticket System — Role-Based Access

A support ticket application demonstrating role-based access control (RBAC)
enforced at the database level with Supabase Row Level Security.

🔗 **Live Demo:** https://ticket-system-roles.vercel.app
📦 **Source:** https://github.com/ibrahim1i1/ticket-system-roles

## Features
- Email/password and Google OAuth authentication via Supabase Auth
- User dashboard: create tickets, view own tickets, track status
- Admin dashboard: view all tickets, toggle status (`pending` / `resolved`)
- Protected routes: `/admin` requires an authenticated admin role
- Server-side authorization: PostgreSQL RLS policies use `auth.uid()` and the `profiles.role` column, so client-side route guards are backed by DB rules
- Loading, caching, and error states handled with TanStack Query

## Tech Stack
React · TypeScript · React Router · TanStack Query · Tailwind CSS · Supabase (Auth, Postgres, RLS) · Vite

## Getting Started
```bash
npm install
# create a .env file with:
# VITE_SUPABASE_URL=...
# VITE_SUPABASE_ANON_KEY=...
npm run dev
