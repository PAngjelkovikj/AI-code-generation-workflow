This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Requirements

Node.js 24.15 or later (the `.nvmrc` file names the line; with nvm run `nvm use`). The Vitest 5 and jsdom 31 packages need it, and the repository's checks run on Node 24. See `AI/docs/DECISIONS.md` (D-7) in the repository for the reason.

## Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds for production (also type-checks all files, tests included) |
| `npm run start` | Serves the production build |
| `npm run lint` | Runs ESLint |
| `npm test` | Runs the component tests once with Vitest and React Testing Library (`src/**/*.test.tsx`) |
| `npm run test:watch` | Runs the component tests and re-runs them on every change |
| `npm run test:e2e` | Runs the browser tests in `e2e/` with Playwright (Chromium). The first time, run `npx playwright install chromium`. In CI it builds and starts the production server; locally it uses the dev server. |

The tests are written by the workflow's test-writer stage before the code (see `AI/docs/SKILLS.md` in the repository). The Component Catalog page at `/component-catalog` shows every component the workflow creates.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
