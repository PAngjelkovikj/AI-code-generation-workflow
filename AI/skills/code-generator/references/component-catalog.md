# Component Catalog

Every UI component the workflow creates is shown on one page of the project, the **Component Catalog**, so it can be seen and checked without building a page for it. The catalog also lets a component have its own page.

The catalog exists in the project already. This file describes it so that you can use it, and rebuild it if the project does not have it.

## Where it lives (Next.js, `src/` layout)

| Path | What it is |
|------|------------|
| `src/app/component-catalog/page.tsx` | The catalog page at `/component-catalog`. Title "Component Catalog". |
| `src/app/component-catalog/[slug]/page.tsx` | One route for every component page, at `/component-catalog/<slug>`. It shows the entry whose `slug` matches, and returns a 404 for an unknown slug or an entry with `hasOwnPage: false`. |
| `src/components/ComponentCatalog/types.ts` | The `CatalogEntry` type (below). |
| `src/components/ComponentCatalog/catalogEntries.tsx` | The registry: `catalogEntries` (an array) and `getCatalogEntry(slug)`. **The only file you edit to register a component.** |
| `src/components/ComponentCatalog/ComponentCatalog.tsx` and `.module.css` | The list page component (BEM block `component-catalog`). Server Component. |
| `src/components/CatalogEntryPage/CatalogEntryPage.tsx` and `.module.css` | The page component for one entry (BEM block `catalog-entry-page`). Server Component. |

A component's own page needs no new route file. The dynamic route serves every entry that has `hasOwnPage: true`.

## The entry type

```ts
export type CatalogEntry = {
  slug: string;        // URL segment: lowercase words joined by hyphens, unique
  title: string;       // heading shown for the entry
  description: string; // one or two sentences on what the component is for
  ticket?: string;     // Jira key of the ticket that created it, for example "SCRUM-6"
  hasOwnPage: boolean; // true: also reachable at /component-catalog/<slug>
  render: () => ReactNode; // renders the component with its sample data
};
```

## What gets registered

- Register every reusable **UI component** a ticket creates: something a person sees on a page and that can be rendered by itself with sample data. The top-level component of a feature is registered (for example the section), not each small helper inside it.
- Do not register pages, layouts, route handlers, hooks, utilities, server actions, types, or data files.
- If a ticket changes a component that already has an entry, keep the entry and update its description or sample data only if they changed. Never remove or reorder other entries.

## How to register a component

1. In `catalogEntries.tsx`, import the component and its sample data at the top, with the `@/` alias. Sample data comes from the file the spec lists for it (for example `sampleFeatures.tsx`). If the component needs props and the spec lists no sample data, ask the user. Do not invent content.
2. Append one object to `catalogEntries`:

```tsx
{
  slug: "features-section",
  title: "Features section",
  description: "A responsive grid of clickable feature cards.",
  ticket: "SCRUM-6",
  hasOwnPage: true,
  render: () => <FeaturesSection features={sampleFeatures} />,
},
```

3. The slug is the component name as lowercase words joined by hyphens (`FeaturesSection` becomes `features-section`). It must not clash with an existing slug. The `title` is the component name as words.
4. Add nothing else to the catalog files. No new CSS, no new route.

## The question about its own page (asked in the plan)

For every component you register, ask the user in the plan (checkpoint 1), in these words:

> Should I also create a page just for `<ComponentName>` at `/component-catalog/<slug>`? (yes or no)

- **Yes:** set `hasOwnPage: true`. The catalog page then links to it. Nothing else is created, because the dynamic route serves it.
- **No:** set `hasOwnPage: false`. The component still appears on the catalog page.
- If the user does not answer, treat it as no, say so in the report, and offer again. The default is never silent: the report states the value that was used.
- One question per component. If a ticket creates several components, ask for each in the same plan.

## Rules

- The catalog is part of the plan. Show the registry change as a modified file, with the entry's slug and the sample data file used.
- Sample data stays in the component's own folder, not in the catalog files.
- A component that cannot be rendered by itself (it needs a provider, a signed-in user, or server data the spec does not provide) is a case for the user: describe what it needs and ask whether to register it with a wrapper or leave it out.
- The catalog components are Server Components. If a registered component is a Client Component, that is fine: the registry only renders it.
- Never edit the catalog page components or the routes for a ticket. If they need a change, say so in the report. It is a separate piece of work.

## If the project has no catalog

Tell the user, and ask whether to create it. If yes, show it in the plan as additions and build the files in the table above to this contract: the entry type, the registry with `catalogEntries` and `getCatalogEntry`, a list page that renders every entry (title, description, ticket, a link when `hasOwnPage` is true, and the rendered component), a page for one entry with a link back to the catalog, a 404 for an unknown slug or an entry without its own page, semantic markup (`main`, one `h1`, `h2` for entries), BEM CSS Modules, and the project's other conventions from the reference files. If the user says no, skip the catalog and say so in the report.
