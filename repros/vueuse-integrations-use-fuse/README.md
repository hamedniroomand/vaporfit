# VueUse integrations: useFuse() in a Vapor component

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

With an empty query the list shows the five fruits. With the query `apr`, the list shows `apricot`, `apple` and `grape`, in this order.

## Actual

The Vapor component shows the same lists as the VDOM component.

## Versions

- `vue` 3.6.0-rc.21
- `@vueuse/integrations` 15.1.0
- `fuse.js` 7.5.0
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
