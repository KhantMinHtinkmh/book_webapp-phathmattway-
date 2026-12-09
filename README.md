# Phathmattway

A bilingual book-summary webapp. Readers can browse summaries in English and Burmese, listen to a summary in the browser, save books, and order the full ebook.

The live shelf is sample writing from Phathmattway Press so the app can be used before a catalog is loaded.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Change the wording

Button labels, menus, and other interface text live in two files. Keep the same keys in both files and change only the text.

- `locales/en.json` for English
- `locales/my.json` for Burmese

Book titles, authors, and summaries are the catalog, not the interface. Edit those under `en` and `my` in `lib/books.js`.

## Language and library

The language switch is in the header and on the profile page. Saved books and orders stay in this browser.

The listen button uses the device voice for English or Burmese. The order button records the full book on this device. Card payment is not connected yet.

## Supabase

The project can still reach the Khant Min Htin database. Copy `.env.example` to `.env`, add the publishable key, and run `npm run check:db`.
