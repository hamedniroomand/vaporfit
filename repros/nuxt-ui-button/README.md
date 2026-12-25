# Nuxt UI: UButton in a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin` and the Nuxt UI Vue plugin. `vite.config.js` adds the Nuxt UI Vite plugin with `router: false`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page and compare the two components.

## Expected

`UButton` renders a `<button>` with the label `Count 0`.
A click changes the label to `Count 1`.

## Actual

The Vapor component renders the button and changes the label the same way as the VDOM component.

## Versions

- `vue` 3.6.0-rc.21
- `@nuxt/ui` 4.13.3
- `tailwindcss` 4.3.5
- `vue-router` 5.7.6
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
