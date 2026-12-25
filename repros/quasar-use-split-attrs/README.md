# Quasar: useSplitAttrs() throws in a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
Each component has `inheritAttrs: false` and puts the attributes and the listeners of its parent on an inner button with `useSplitAttrs()`.
`src/App.vue` passes a `title` and a click listener to each component and shows the number of clicks under it.
The app uses `createApp()` with `vaporInteropPlugin`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page. Click each Save button.

## Expected

Each button has the title `Save the form`, and the click changes the number to `1`.

## Actual

The VDOM component works as expected.
The Vapor component renders nothing. The console has `TypeError: Cannot destructure property 'attrs'`: `useSplitAttrs()` reads `attrs` of `getCurrentInstance()`, which returns null in a Vapor component (`node_modules/quasar/src/composables/use-split-attrs/use-split-attrs.js`).

## Versions

- `vue` 3.6.0-rc.21
- `quasar` 2.36.0
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
