# Product Search Engine

A Google-style dark mode search engine built with **Next.js 15**, backed by Google Sheets.

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features
- Live search across Particular, Category, and Price
- Category filter pills with item counts
- Keyword highlighting in results
- Server-side CSV fetching with 60s revalidation (ISR)
- Fully responsive dark mode UI
- Built with Next.js 15 App Router + TypeScript

## Updating the Data Source

The Google Sheet CSV URL is in `src/app/page.tsx`:

```ts
const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/...';
```

Replace it with your own published CSV URL.

To publish your sheet:
1. Open Google Sheets
2. File → Share → Publish to web
3. Choose your sheet tab → CSV format → Publish
4. Copy the URL and paste it into `page.tsx`

## Build for Production
```bash
npm run build
npm start
```
