# @unhead/vue: useHead() in a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin` and the head of `createHead()` from `@unhead/vue/client`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page, and look at the `<meta>` tags in `<head>`. Click each button.

## Expected

Each component calls `useHead()` with a ref. It adds `<meta name="probe-vdom">` or `<meta name="probe-vapor">` with the content `mounted`.
The button changes the content to `changed`.

## Actual

The Vapor component adds and changes its meta tag the same way as the VDOM component.

## Versions

- `vue` 3.6.0-rc.20
- `@unhead/vue` 3.5.5
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
