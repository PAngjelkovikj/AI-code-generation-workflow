# CSS conventions: BEM with CSS Modules

All generated styles use BEM (Block, Element, Modifier) naming, written in CSS Modules files (`<Component>.module.css`).

## Naming

- **Block**: the component itself, in lowercase kebab-case. It matches the component name: `FeatureCard` gives `.feature-card`.
- **Element**: a part of the block, joined with two underscores: `.feature-card__title`, `.feature-card__icon`.
- **Modifier**: a variant or state, joined with two hyphens: `.feature-card--highlighted`. A modifier is always used together with its block or element class, never alone.
- Never chain elements (`.feature-card__body__title` is wrong). Elements always belong to the block: `.feature-card__title`.
- One block per component file. A child component is its own block in its own file.

## Writing the CSS

- Use single-class selectors only. No element selectors (`h2 {}`) and no ID selectors inside a module. No nesting that raises specificity.
- Keep a modifier's rules small. They override only what differs from the block.
- Put responsive rules in `@media` queries inside the same file, after the base rules (mobile-first, `min-width`) unless the ticket specifies otherwise. Use the breakpoints the ticket gives.
- Take colours, spacing and font sizes from CSS custom properties. Reuse the ones already in `globals.css`. If the ticket carries design tokens, define them as custom properties on the block or in `globals.css`. Do not scatter raw values.
- Global styles (`globals.css`) hold only truly global rules (resets, tokens, base typography), imported once in the root layout.
- Do not add Tailwind classes or inline `style` props for static styling.

## Using the classes in TSX

CSS Modules already scope class names, so BEM here gives readable structure and consistent naming, not collision protection. Import the module as `styles`.

```tsx
import styles from "./FeatureCard.module.css";

<article className={styles["feature-card"]}>
  <h3 className={styles["feature-card__title"]}>{title}</h3>
</article>
```

- Use bracket access (`styles["feature-card__title"]`). It works for every BEM name, including hyphens.
- Combine a block and a modifier by joining the two class names:

```tsx
const className = [
  styles["feature-card"],
  highlighted ? styles["feature-card--highlighted"] : "",
]
  .filter(Boolean)
  .join(" ");
```

- Do not add a classnames library for this unless the project already has one.
- Every class used in TSX exists in the module file, and every class in the module is used. Remove leftovers.

## Check before reporting

Review the module files for selectors that break the rules above. The lint and build checks are run, or handed to the user, as described in Step 5 of `SKILL.md`.
