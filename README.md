# Phat Hmat Tway

A bilingual book-summary webapp. Readers can browse summaries in English and Burmese, listen to a summary in the browser, save books, and order the full ebook.

The live shelf is sample writing so the app can be used before a catalog is loaded. The name stays Phat Hmat Tway in both languages.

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

The listen button uses the device voice for English or Burmese. Buying a book shows a QR code and the price in MMK. The code contains the book title and amount. Replace the text in `lib/payment.js` if you want the QR to open a specific payment link.

## Supabase

The project can still reach the Khant Min Htin database. Copy `.env.example` to `.env`, add the publishable key, and run `npm run check:db`.
