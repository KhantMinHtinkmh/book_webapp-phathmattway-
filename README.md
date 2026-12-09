# book_webapp-phathmattway-

This app talks to the **Khant Min Htin** Supabase project (`ywomchlwjmsubpaumaoc`, region `ap-northeast-1`).

## Connect

1. Copy the example env file:

   ```bash
   cp .env.example .env
   ```

2. In the [Supabase dashboard](https://supabase.com/dashboard/project/ywomchlwjmsubpaumaoc/settings/api-keys), copy the **publishable** key into `SUPABASE_PUBLISHABLE_KEY`. Leave secret keys out of this repo.

3. Install dependencies and check the connection:

   ```bash
   npm install
   npm run check:db
   ```

`src/lib/supabase.js` creates the client from those environment variables. The Data API is reachable. The `public` schema does not have a `books` table yet, so the check reports that table as not created.

## Security

- Commit `.env.example` only. `.env` is gitignored.
- The publishable key is safe for client-side reads that Row Level Security allows.
- Do not add the secret key, the service role key, or the database password to the app or to git.
