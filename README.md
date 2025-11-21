## Cipher Sift — Instant String Decoder

Investigate suspicious payloads, puzzle clues, or obfuscated tokens directly in the browser. Cipher Sift runs entirely client-side, providing a safe workspace to experiment with string data.

### Features

- Real-time composition metrics highlighting length, letter/digit balance, and a rough entropy estimate.
- Automatic attempts for Base64 (including URL-safe variants), hex, URL decoding, ROT13, Atbash, and the most plausible Caesar shifts.
- Copy-to-clipboard helpers for every successful decode.
- Responsive layout with Tailwind-powered theming that works beautifully on desktop and mobile.

### Local Development

```bash
npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to interact with the app. Edits to files inside `src/` hot-reload instantly.

### Production Build

```bash
npm run lint
npm run build
```

The project is ready to deploy on Vercel (`next build` output is static). Continuous deployment is configured through `vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-3a0c0444`.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
