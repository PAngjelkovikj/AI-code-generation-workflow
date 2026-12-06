# Next.js conventions for generated code

Rules for code generated into a Next.js App Router project. They come from the official Next.js documentation (checked December 2026) and from the project owner's own research notes. The installed Next.js version can differ from the documentation, so the project's own files always win over this list.

## 0. Read the project first

Before writing any file:
1. Read the project's `AGENTS.md`. If it says to read `node_modules/next/dist/docs/` before writing code, install dependencies if needed and read the guides that apply to the ticket.
2. Read `package.json` for the Next.js, React and TypeScript versions, and `tsconfig.json` for the path alias (default `@/*` pointing to `src/*`).
3. Look at the existing folders under `src/` and follow the layout that is already there.
4. Where the ticket lists file paths, use those paths exactly. The ticket wins over the example layout in section 5.

## 1. Server and client components

- Pages and layouts are Server Components by default. Keep them that way.
- Add `'use client'` only to a file that needs state, effects, event handlers or browser APIs (`window`, `localStorage`). Place it as low in the tree as possible, on small interactive leaf components, not on whole pages or sections.
- If a component is purely presentational, do not mark it `'use client'`. A link or a card with no state needs no client code.
- Everything a client file imports ends up in the browser bundle, so do not import large or server-only modules into it.
- Pass Client Components only the props they use. Props are serialized and sent to the browser. Never pass a full database record, an ORM model or a token. Map the data to the fields the UI needs.
- Props must be serializable. Functions such as `onClick` cannot be passed from a Server Component to a Client Component. If a server parent needs to hand over behaviour, move the handler into the client component.
- To show server-rendered content inside a client component, pass it as `children` or another prop.
- Wrap a third-party component that needs the client in your own small `'use client'` file and import that wrapper.
- A context provider is a Client Component that accepts `children`. Place it as deep in the tree as possible.
- Compound components (`Menu.Item`) break across the boundary. Use named exports for pieces that a Server Component imports.

## 2. Data and mutations

- Fetch data in Server Components, close to where it is used. Run independent fetches in parallel with `Promise.all`, not one after another.
- Do not call your own Route Handler (`/api/...`) from a Server Component. Call the data function directly.
- Use Route Handlers only when a Client Component or an outside caller needs an endpoint.
- Wrap slow components in `<Suspense>`, or add `loading.tsx` to a dynamic route.
- Handle form submissions and updates with Server Actions (`'use server'`). Validate input on the server with a schema library such as Zod, and check authorization inside each action. Client-side checks can be bypassed.
- Be deliberate about caching. Never store per-user data in a shared cache.
- Do not add data fetching, Server Actions or caching to a ticket that does not ask for them. A presentational component takes its data as props.

## 3. Security and environment

- Put `import 'server-only'` at the top of files that hold database clients, secrets or internal business logic. A client component that imports them then fails at build time. Installing the `server-only` package is optional in Next.js but avoids lint warnings about extraneous dependencies.
- Only variables prefixed `NEXT_PUBLIC_` reach the browser. Never prefix a secret, and never put a secret in the `env` key of `next.config.ts`.
- Never commit `.env*` files.
- Treat the request proxy (`proxy.ts`, which replaces `middleware.ts` in current Next.js) as a convenience for redirects, not as the only security check. Verify permissions in Server Actions and data-access functions.

## 4. TypeScript

- The project runs in strict mode. Do not use `any`. Prefer `unknown` plus narrowing.
- Type component props with an exported `type` or `interface` named `<Component>Props`. Type API responses, configuration objects and environment variables too.
- Keep shared types and data shapes in a `types.ts` next to the feature (or in `src/types/` if used across features).
- Use `import type` for type-only imports.
- Use the `@/` alias for imports that cross feature folders. Use relative imports inside one component folder.
- Use the type helpers that Next.js generates where the project already does (for example `LayoutProps<"/">` in the root layout).

## 5. Project structure

- Keep `src/app/` for routing files (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `route.ts`). Put components and logic outside the route files.
- Only a `page` or `route` file makes a folder routable, so other files can sit next to them safely. A `_folder` prefix opts a folder out of routing.
- Choose one organization strategy and stay consistent. Follow what the project already uses. The default for this workflow is one folder per feature component, as the tickets specify:

```
src/
  app/                       routing only
  components/
    <ComponentName>/         one folder per component or feature
      <ComponentName>.tsx
      <ComponentName>.module.css
      types.ts
  lib/                       data access, API wrappers (server-only code)
  hooks/                     custom client hooks
  types/                     types shared across features
```

- File names: PascalCase for component files, camelCase for hooks (`useThing.ts`), lowercase for route files.
- One exported component per file. A small private helper component may share its parent's file.

## 6. Built-in components

- Navigation: use `next/link` for internal links (prefetching and client-side transitions). Plain `<a>` is fine for external links, with `rel="noopener noreferrer"` when it opens a new tab. A card that is clickable as a whole is one link, not a link plus a nested link.
- Images: use `next/image` with `alt`, and `width` and `height` (or `fill`). Static imports get their size automatically. Remote images need `images.remotePatterns` in `next.config.ts`, as specific as possible. Use `priority` only for the main above-the-fold image.
- Icons: use inline SVG components or files in `public/`. Do not download or copy assets from a design tool unless the ticket says so.
- Fonts: use `next/font`. Do not link fonts from external stylesheets.
- Metadata: use the Metadata API (`export const metadata` or `generateMetadata`), not manual `<head>` tags.
- Heavy client-only widgets (editors, charts, off-screen modals): load with `next/dynamic`.

## 7. Accessibility

- The Next.js ESLint setup includes `eslint-plugin-jsx-a11y`. Fix its warnings. Do not disable the rules.
- Use semantic elements (`main`, `section`, `nav`, `ul`, `button`, `a`) before `div` with a role.
- Every `img` and `Image` has meaningful `alt` text. Decorative images use `alt=""`.
- Interactive elements are reachable and operable with the keyboard and show a visible focus style. Do not remove outlines without a replacement.
- Check colour contrast. Respect `prefers-reduced-motion` for animations and transitions.
- Give each page a unique, descriptive title. The route announcer reads `document.title`, then the `h1`.

## 8. Before reporting a result

Run `npm run lint` and `npm run build` in the project folder, or have the user run them when you cannot (see Step 5 of `SKILL.md`). Fix errors. Report any warning that remains. A successful `next build` is Next.js's own check before production.

## Sources

- Next.js docs: Server and Client Components, The Server and Client Boundary, Project structure and organization, CSS, Linking and Navigating, Image Optimization, Accessibility, Production checklist (nextjs.org/docs).
- The project owner's notes on Next.js best practices (attached to the conversation on 2026-12-05).
