# Phat Hmat Tway

A bilingual book-summary webapp. Readers can browse the catalog in English and Burmese, then log in or sign up to read or listen to a summary, save books, and order the full ebook.

The name stays Phat Hmat Tway in both languages. The catalog lives in the Khant Min Htin Supabase project.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Copy `.env.example` to `.env` and add the publishable key.

## Change the wording

Button labels, menus, and other interface text live in two files. Keep the same keys in both files and change only the text.

- `locales/en.json` for English
- `locales/my.json` for Burmese

Book titles and summaries come from the `categories` and `books` tables in Supabase. Cover images live in `public/covers` as compressed WebP files, and each book row stores the path in `cover_url`.

## Language and library

The language switch is in the header and on the profile page. Light and dark appearance is on the profile page. Saved books, theme, and orders stay in this browser.

Home can show banners from the `banners` table. Admins add and change them at `/admin/banners`.

The listen button uses the device voice for English or Burmese. Buying a book shows a QR code and the price in MMK. The code contains the book title and amount. Replace the text in `lib/payment.js` if you want the QR to open a specific payment link.

## Supabase

The site reads published rows from `public.categories` and `public.books`. Admin logins from the old local database were not uploaded.

Accounts use Supabase Auth. `/signup` sets a password, `/login` checks email and password, then both send a one-time code to email (including Gmail). They enter that code on `/verify` to finish. Paste the same Magic Link HTML into the Confirm signup template so signup codes include `{{ .Token }}`. Guests can browse titles. Reading or listening to a summary requires an account. Anonymous API access cannot select the `summary` column. Admin login still uses email and password.

Login goes to `/login`, signup to `/signup`, then `/verify` for the 6-digit code. A link in the email opens `/auth/callback`. Add that callback URL under [Auth URL configuration](https://supabase.com/dashboard/project/ywomchlwjmsubpaumaoc/auth/url-configuration), for example `https://phathmattway.com/auth/callback` and `http://localhost:3000/auth/callback`.

The Magic Link email template must include the six-digit code. In [Email Templates](https://supabase.com/dashboard/project/ywomchlwjmsubpaumaoc/auth/templates) paste the HTML from `supabase/templates/magic-link.html`. Keep `{{ .Token }}` exactly. Suggested subject: `Your Phat Hmat Tway code`.

To send those emails from Gmail instead of the default mailer, add Gmail SMTP under [Auth settings](https://supabase.com/dashboard/project/ywomchlwjmsubpaumaoc/auth/providers) (smtp.gmail.com, port 587, a Gmail app password). Do not put that password in the git repo.

Admin staff use `/admin/login`. The dashboard at `/admin` can edit books, categories, and home banners. The book summary editor can add headings and lists; the reader page shows the same structure. Access is stored in Auth `app_metadata.role`, not in profile fields the user can change.

```bash
npm run check:db
```
