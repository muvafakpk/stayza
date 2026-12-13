# Stayza

## Local development

```sh
npm install
npm run dev
```

Open the Vite URL printed in the terminal. The admin dashboard is available at `/admin`; the public homepage and site routes remain unchanged.

## Supabase setup

The admin dashboard uses one Supabase client in `src/utils/supabase.js`. Configure these Vite variables in `.env.local` for local development and in the deployment platform's build environment:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

The publishable key is intended for browser use. Never put a `service_role` or secret key in Vite environment variables. Admin sign-in uses Supabase Authentication; there is no public signup flow. Database reads and writes go directly through the authenticated client and remain subject to the existing Row Level Security policies.

The dashboard expects the existing `public.resorts` table to expose these columns: `id`, `place`, `resort_name`, `cost`, `revenue`, generated `profit`, and `entry_date`. The app does not create tables, policies, or profit values. Insert and update requests omit `profit` so the existing generated column calculates it.

## Deployment

For static hosting, set both `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in the hosting platform's build environment, then rebuild and redeploy. The local `.env.local` file is ignored by Git and is not included in deployments automatically. Supabase Auth and the configured RLS policy must allow the intended admin account to access the `resorts` table.
