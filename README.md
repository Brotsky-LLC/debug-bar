# Debug Bar for React

`@brotskyllc/debug-bar` is a resizable bottom drawer for your own debug tools. You bring the panels; the bar handles the rest:

- Drag the top edge (or use the up and down arrow keys) to resize. Height and open state are saved in local storage.
- Pads the page while open so the bar never covers content, and can keep clear of a sidebar.
- Toggles with a keyboard shortcut (Ctrl+Shift+D by default).
- Shows a tab per panel. Each panel can hide itself by environment or route.
- Renders nothing for people without access, and nothing on the server.
- No dependencies beyond React 18 or 19. Works with Next.js App Router (every export is a client component).

[npm package](https://www.npmjs.com/package/@brotskyllc/debug-bar) · [License](./LICENSE)

<p>
  <a href="https://www.prlane.com/"><img src="https://www.prlane.com/brand/prlane/prlane-symbol-dark.png" alt="" height="24" align="absmiddle"> Proudly uses PRLane</a>
  &nbsp;·&nbsp;
  <a href="https://www.brotskydesigns.com/"><img src="https://www.brotskydesigns.com/apple-touch-icon.png" alt="" height="24" align="absmiddle"> By Brotsky, LLC</a>
</p>

## Used by

<p>
  <a href="https://www.myguardforce.com/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://www.myguardforce.com/myguardforce-logo-dark.svg"><img src="https://www.myguardforce.com/myguardforce-logo.png" alt="" height="24" align="absmiddle"></picture> MyGuardForce</a>
</p>

MyGuardForce uses the original debug bar for its in-app developer tools.

## Install

```bash
npm install @brotskyllc/debug-bar
```

## Use it

```tsx
"use client";

import { DebugBar, DebugBarProvider, DebugBarTrigger, definePanel } from "@brotskyllc/debug-bar";
import { queryStatsPanel } from "@brotskyllc/prisma-request-profiler/panel";

const panels = [
  queryStatsPanel(),
  definePanel({
    id: "env",
    title: "Environment",
    render: () => <pre>{JSON.stringify({ commit: process.env.NEXT_PUBLIC_COMMIT }, null, 2)}</pre>,
  }),
  definePanel({
    id: "reset-db",
    title: "Database",
    visible: (ctx) => ctx.env !== "production",
    render: () => <ResetDatabaseButton />,
  }),
];

export function DevTools({ isStaff, env }: { isStaff: boolean; env: string }) {
  return (
    <DebugBarProvider storageKey="my-app-debug-bar" shortcutEnabled={isStaff}>
      <DebugBar canAccess={isStaff} panels={panels} context={{ env }} />
      <footer>
        <DebugBarTrigger canAccess={isStaff} />
      </footer>
    </DebugBarProvider>
  );
}
```

`canAccess` only hides the UI. Keep the real permission checks on your server, for every action a panel can take.

### Keep the bar out of everyone else's download

Load the bar lazily behind your access check, so people who can't see it never download its code or your panels' code:

```tsx
const DevTools = dynamic(() => import("./DevTools").then((m) => m.DevTools), { ssr: false });

{isStaff && <DevTools isStaff env={env} />}
```

## Panels

A panel is `{ id, title, render, visible? }`. `definePanel` only adds types. `visible(context)` gets whatever you pass as `context` on `<DebugBar>`, for example the environment or the current route. When the open tab stops being visible, the bar falls back to the first visible one. Only the open panel renders.

Ready-made panels:

- [`@brotskyllc/prisma-request-profiler`](https://www.npmjs.com/package/@brotskyllc/prisma-request-profiler): `queryStatsPanel()` shows each GraphQL operation's Prisma queries, timings and a waterfall.

## Props

| Prop | Default | What it does |
| --- | --- | --- |
| `canAccess` | required | Show the bar to this viewer |
| `panels` | required | The tabs, in order |
| `context` | `{}` | Passed to each panel's `visible` |
| `title` / `description` | "Debug bar" / shortcut hint | Header text |
| `insetLeft` | `null` | Left offset (px or CSS length) to keep clear of a sidebar |
| `reserveSpace` | `true` | Pad the bottom of the page while open |
| `defaultPanelId` | first visible | Tab to open first |
| `activePanelId` | none | The open tab, when your app controls it (pair with `onPanelChange`) |
| `onPanelChange` | none | Called with the new tab id |
| `testId` | "debug-bar" | `data-testid` on the bar's root |
| `components` | none | `TabButton` and `CloseButton` to render with your design system |
| `classNames` | none | Extra classes for `root`, `header`, `tabs`, `panel` |
| `zIndex` | `50` | Stacking order |

`DebugBarProvider` takes `storageKey` (default "debug-bar"), `shortcut` (default "ctrl+shift+d", `null` to turn off), `shortcutEnabled`, and `storageKeys` (`{ open, height }`) to keep the exact localStorage keys your app already uses. `useDebugBar()` returns `{ isOpen, setIsOpen, toggle, height, setHeight }` for your own controls.

## Styling

The bar uses Tailwind class names on shadcn-style tokens (`bg-background`, `bg-muted`, `text-muted-foreground`, `border`). With Tailwind 4, add the package to your sources:

```css
@source "../node_modules/@brotskyllc/debug-bar/dist";
```

Without Tailwind, pass your own `classNames` and `components`, or style `[data-testid="debug-bar"]`.

## Tests

```bash
bun install
bun test
bun run typecheck
```

## License

MIT © Brotsky, LLC
