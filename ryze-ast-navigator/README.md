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

## Keyboard navigation

- Up/down move to the parent or first child; left/right move between siblings.
- Space reads a node summary, Enter reads its source text, and W reads its
  ancestor path.
- Navigation shortcuts are ignored while editing text fields or contenteditable
  elements.

Accessibility preferences and the latest custom input are saved locally in the
browser under the versioned `ryze-ast-navigator:prefs:v1` key.
The accessibility panel includes speech rate and mute, depth cues, high
contrast, dyslexia-friendly spacing, and a visual blur mode. Presets include a
condition-logic bug, nested shipping rules, and a structured square-root
expression. Custom code and math are parsed before submission, with syntax
errors shown inline.

## Source layout

- `src/adapters/` parses code and math expressions and indexes their trees.
- `src/audio/` provides browser speech and depth-tone helpers.
- `src/components/` contains the workspace, navigation controls, and custom
  input dialog.
- `src/data/` contains example presets.
- `src/hooks/` contains tree navigation and local preference state.
