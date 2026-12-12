# Stayza

## Run locally

```sh
npm install
npm run dev
```

Open `http://localhost:5174/`. The command starts Vite and the admin API together. Admin records are written to `server/data/business-records.json`, which is ignored by Git.

## Admin dashboard

Open the three-dot menu and select **Admin login**, or go to `/admin`. The dashboard includes monthly revenue charting, room totals, place records, and add/delete actions. The chart sums the price/revenue values entered for each month; it does not contain sample business data.

Local admin credentials are read by the server from `.env.local`, which is ignored by Git. This project’s local file is preconfigured for the credentials requested by the owner. Never commit `.env.local` or share its contents.

## Production deployment

This application needs a Node.js host; static hosting such as GitHub Pages cannot run the admin API. Build and start it with:

```sh
npm run build
npm start
```

Configure these environment variables on the host:

- `ADMIN_EMAIL`
- `ADMIN_PASSWORD` using a strong, unique password
- `ADMIN_SESSION_SECRET` using a long, random secret
- `API_PORT` if the host requires a specific port
- `API_HOST=0.0.0.0` if required by the host

Serve the app over HTTPS so the admin session cookie is secure. The JSON record file needs persistent disk storage; ephemeral hosting filesystems will lose records when the instance is replaced. For multiple server instances, move records to a shared database such as PostgreSQL or Supabase.
