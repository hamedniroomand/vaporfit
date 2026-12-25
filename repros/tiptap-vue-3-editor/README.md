# Tiptap: useEditor() and EditorContent in a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page and compare the two components.

## Expected

`EditorContent` renders an editable ProseMirror editor with `<p>Hello</p>`. A click on the button selects the text and runs the bold command, and the content becomes `<p><strong>Hello</strong></p>`.

## Actual

The Vapor component renders the editor and makes the text bold the same way as the VDOM component.

## Versions

- `vue` 3.6.0-rc.21
- `@tiptap/vue-3` 3.35.3
- `@tiptap/starter-kit` 3.35.3
- `@tiptap/pm` 3.35.3
- `@tiptap/core` 3.35.3
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
