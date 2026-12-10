# ryze-ast-navigator

A client-side React + Vite starter for navigating JavaScript syntax trees and
math expressions. It has no backend, database, or login. Math is rendered with
KaTeX and its stylesheet is imported by `src/main.jsx`.

## Development

```sh
npm install
npm run dev
```

Run `npm run build` to create a production build and `npm run lint` to check the
source.

## Source layout

- `src/adapters/` parses code and math expressions and indexes their trees.
- `src/audio/` provides browser speech and depth-tone helpers.
- `src/components/` contains the workspace, navigation controls, and custom
  input dialog.
- `src/data/` contains example presets.
- `src/hooks/` contains tree navigation and local preference state.
