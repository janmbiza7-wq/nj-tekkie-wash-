# NJ Tekkie Wash — Vercel + GitHub starter

A React + Vite website with Supabase authentication, bookings, customer order tracking, admin status updates, in-app notifications and customer reviews.

## Quick start

1. Read `README-SETUP.html` for the complete step-by-step guide.
2. `npm install`
3. Copy `.env.example` to `.env.local` and add your Supabase Project URL and public anon/publishable key.
4. Run `supabase/schema.sql` in your Supabase SQL Editor.
5. `npm run dev`

## Build

`npm run build`

## Deployment

Deploy the GitHub repository to Vercel. Add the three `VITE_` environment variables in Vercel Project Settings → Environment Variables, then redeploy.

## Security

- Never put Supabase service-role keys or passwords in frontend code.
- RLS policies are included in `supabase/schema.sql`.
- Promote the business administrator account by running the SQL statement at the bottom of that schema.
- Customer reviews require a completed order and remain hidden until approved.

## Notification scope

Order status changes create in-app notifications and realtime tracking updates. Automated email/SMS/WhatsApp delivery and web push when the customer is offline are not configured; these require external provider setup and server-side secrets.
