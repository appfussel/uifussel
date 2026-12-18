![uifussel](docs/banner.png)

The look and the window frame of the appfussel desktop apps ([gitfussel](https://github.com/appfussel/gitfussel),
[pkgfussel](https://github.com/appfussel/pkgfussel)): Catppuccin colors, base styles, the shared components and the
app shell with title bar, browser-like tabs, icon bars at the sides and a status bar with the console.

It ships its Svelte and TypeScript sources as they are; the app's Vite build compiles them.

## Use it in an app

Add a tagged version:

```sh
pnpm add github:appfussel/uifussel#v1.0.0
```

```ts
import "uifussel/styles/index.css";
import AppShell from "uifussel/components/AppShell.svelte";
import { contextMenu } from "uifussel/lib/contextMenu.svelte";
```

The app keeps its own styles after `uifussel/styles/index.css` and adds its own colors (like `--added` or `--major`)
on top of the shared ones.

`svelte`, `@lucide/svelte` and `@tauri-apps/api` come from the app. So that there is only one of each, the app's
`vite.config.ts` lists them in `resolve.dedupe`, and its `tsconfig.json` maps them to its own `node_modules` in
`paths`.

## Work on it next to an app

Point the app at the local checkout:

```sh
pnpm add uifussel@link:../uifussel
```

Changes show up in the app's dev server right away. Vite has to be allowed to serve files from `../uifussel`, see
`server.fs.allow` in the app's `vite.config.ts`.

Before committing in the app, point it back at a tag. A `link:` dependency breaks the app's CI, which only checks out
the app.

## New version

Add the version to [CHANGELOG.md](CHANGELOG.md) and to `package.json`, then push a tag like `v1.1.0`. Each app moves
to it when it is ready:

```sh
pnpm add github:appfussel/uifussel#v1.1.0
```

## What is in it

- `styles/`: `catppuccin.css` (all four flavors), `base.css` (variables, buttons, inputs, helpers), menus, dialogs,
  the settings page and cards, split panes, console and `shell.css` for the window frame
- `components/`: `AppShell`, `TitleBar`, `WindowTabs`, `ActivityBar`, `AboutView` (the Info page),
  `WindowControls`, `Console`, `Split`, `Modal`,
  `FormDialog`, `DialogHost`, `Dropdown`, `ContextMenuHost`, `EmptyState`, `RefreshButton`, `SettingsCard`, `Icon`
- `lib/`: theme, stored values, popups, context menu, dialogs, the shared icons and the shell state
- `scripts/licenses.mjs`: writes the app's `src/licenses.json` (shipped npm packages and Rust crates with their
  licenses) for `AboutView`; run it from the app's folder

## Development

```sh
pnpm install
pnpm check
```

## Support

If you want to support my work, you can do that on [Steady](https://steady.page/de/appfussel)
or [Patreon](https://www.patreon.com/cw/appfussel).

## License

[AGPL-3.0-or-later](LICENSE).

Colors are from [Catppuccin](https://github.com/catppuccin) under the MIT License, icons from
[Lucide](https://lucide.dev) under the ISC License.
