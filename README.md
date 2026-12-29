# FileSure Company Search

A client-side company directory for searching current and former company names or
company numbers. The included `public/companies.csv` is synthetic demonstration
data, not an official registry.

## Run locally

```sh
npm install
npm run dev
```

Run the tests and create a production build with:

```sh
npm test
npm run build
```

The production files are written to `dist/`.

## How it works

- The app fetches `/companies.csv` and parses it with Papa Parse. The loader
  checks required columns and values, unique company numbers, calendar-valid
  incorporation dates, and numeric paid-up capital.
- Search is implemented as pure functions in `src/search`. It normalizes text,
  recognizes common legal-suffix variations, and ranks exact company numbers,
  exact current names, exact former names, prefixes, all-word matches, and
  typo-tolerant matches in that order. Match results include an explanation.
- The UI searches the loaded records in the browser. It computes ranked matches
  once per debounced query, then applies state/status filters to that result set.
- The query and selected filters are stored in the URL, so links can be shared
  and browser Back/Forward restores prior search state. Results are shown 20 at
  a time.

## Decisions and trade-offs

- Keeping search pure and separate from the UI makes ranking behavior easier to
  test and maintain without a backend.
- The full directory is downloaded to the browser. This keeps the app simple
  and responsive for the current 600-record sample, but is not intended for
  confidential data or a very large directory.
- Typo tolerance can return approximate matches; the UI labels the match type
  so users can distinguish exact records from approximate ones.
- Search and filtering are client-side. There is no authentication, server-side
  indexing, or live registry integration.

## Deploy to Vercel

1. Import the repository in Vercel and select the Vite framework preset.
2. Set the build command to `npm run build` and the output directory to `dist`.
   Vercel can use `npm install` as the install command.
3. Deploy. No environment variables or backend services are required.

Vite copies `public/companies.csv` into the deployed output, where the app
loads it from `/companies.csv`.
