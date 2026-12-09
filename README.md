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

Accounts use Supabase Auth. `/signup` and `/login` create a profile row and an optional avatar. Email confirmation is not used. Guests can browse titles. Reading or listening to a summary requires an account. Anonymous API access cannot select the `summary` column.

Admin staff use `/admin/login`. The dashboard at `/admin` can edit books, categories, and home banners. The book summary editor can add headings and lists; the reader page shows the same structure. Access is stored in Auth `app_metadata.role`, not in profile fields the user can change.

```bash
npm run check:db
```
