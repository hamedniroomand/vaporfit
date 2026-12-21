# TanStack Virtual: useVirtualizer() in a Vapor component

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

The list has 1000 rows of 20px in a box of 100px. Five rows render, from `Row 0`. After a scroll to 10000px, five rows render, from `Row 500`.

## Actual

The Vapor component renders the same rows as the VDOM component, before and after the scroll.

## Versions

- `vue` 3.6.0-rc.20
- `@tanstack/vue-virtual` 3.14.4
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
