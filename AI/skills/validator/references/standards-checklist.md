# Standards checklist (check B)

What check B looks for in the code that the ticket changed (test files are not checked here). Each item names the rule file in the `code-generator` skill it comes from. M means must (blocks), S means should (advice, does not block). Lint and the build already catch the type errors and the accessibility lint rules, so those are not repeated here.

Rule files: `NX` = `references/nextjs-conventions.md`, `BEM` = `references/css-bem-conventions.md`, `CAT` = `references/component-catalog.md`, `SK` = the code-generator's `SKILL.md`.

## Scope and plan

| Id | Check | Level | Source |
|----|-------|-------|--------|
| P-1 | Every file in the spec's `deliverables.files` exists, and no file outside the plan or the spec changed (apart from the ticket's own tests) | M | SK steps 4 and 5 |
| P-2 | No test file was written or changed by the code stage after the test stage approved it | M | SK step 4 |
| P-3 | No configuration file (`package.json`, `next.config.ts`, `tsconfig.json`, ESLint config) changed unless the plan listed it; no new dependency without approval | M | SK step 4 |
| P-4 | No props, options or features beyond what the spec names | M | SK step 4 |
| P-5 | All of the ticket's code is on its `feature/` branch, nothing on `main` | M | SK step 1 |

## Next.js and TypeScript

| Id | Check | Level | Source |
|----|-------|-------|--------|
| N-1 | Server Components by default; `'use client'` only on files that need state, effects, event handlers or browser APIs, and as low in the tree as possible | M | NX 1 |
| N-2 | Props passed to Client Components are serializable and minimal (no functions from a Server Component, no whole records) | M | NX 1 |
| N-3 | No data fetching, Server Actions or caching that the ticket did not ask for; a presentational component takes data as props | M | NX 2 |
| N-4 | No secrets or `.env` files committed; no secret in a `NEXT_PUBLIC_` variable | M | NX 3 |
| N-5 | No `any`; props typed with an exported `<Component>Props`; `import type` for type-only imports | M | NX 4 |
| N-6 | The `@/` alias for imports across feature folders, relative imports inside one component folder | S | NX 4 |
| N-7 | Files in the layout the ticket and the project use (`src/components/<Name>/`), PascalCase component files, one exported component per file | M | NX 5 |
| N-8 | Internal links use `next/link`; images use `next/image` with `alt`; fonts use `next/font`; no manual `head` tags | M | NX 6 |
| N-9 | Semantic elements before `div` with a role; decorative icons are hidden from assistive technology; links and buttons have an accessible name | M | NX 7 |
| N-10 | Every interactive element shows a visible focus style; no outline is removed without a replacement | M | NX 7 |
| N-11 | `prefers-reduced-motion` respected for any animation or transition | S | NX 7 |

## CSS (BEM with CSS Modules)

| Id | Check | Level | Source |
|----|-------|-------|--------|
| C-1 | Class names follow BEM: block in kebab-case matching the component, `__element`, `--modifier`; no chained elements; a modifier never used alone | M | BEM naming |
| C-2 | One block per module file; the file is `<Component>.module.css` next to the component | M | BEM naming |
| C-3 | Single-class selectors only: no element selectors, no ID selectors, no specificity-raising nesting | M | BEM writing |
| C-4 | Mobile-first `min-width` media queries after the base rules, with the breakpoints from the ticket | M | BEM writing |
| C-5 | Colors, spacing and sizes come from custom properties, not raw values scattered through the rules | S | BEM writing |
| C-6 | No Tailwind classes and no inline `style` props for static styling | M | BEM writing |
| C-7 | TSX uses bracket access (`styles["block__element"]`); every class used exists in the module and every class in the module is used | M | BEM using the classes |
| C-8 | No global styles added for a component; `globals.css` holds only truly global rules | M | BEM writing |

## Component Catalog

| Id | Check | Level | Source |
|----|-------|-------|--------|
| K-1 | Every new reusable UI component has one entry in `catalogEntries.tsx` with slug, title, description, `ticket` and `hasOwnPage` set to the user's answer | M | CAT register |
| K-2 | The sample data lives in the component's own folder, not in the catalog files | M | CAT rules |
| K-3 | No change to the catalog page components, the catalog routes or other entries (no removal, no reordering) | M | CAT rules |
| K-4 | No route file was created for a component's own page; the dynamic route serves it | M | CAT register |
| K-5 | The slug is the component name as lowercase words joined by hyphens and is unique | M | CAT register |
| K-6 | No other existing page was edited to render the component, unless the ticket lists that page | M | SK step 4 |

## Read before judging

A rule applies only where it fits the file. Say "not applicable" for a rule that does not (for example no animation, so N-11). When a rule and the ticket disagree, the ticket wins and the finding goes to the user, not to the code-generator. A new rule is added to this list together with the rule it comes from, never on its own.
