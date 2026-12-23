# Vuetify: `useTheme()` throws in a Vapor component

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

The text is `light`.

## Actual, in the Vapor component

The element is missing. The console reports `Error: [Vuetify] useTheme must be called from inside a setup function`.

`useTheme` stops when `getCurrentInstance()` gives no instance, and that is `null` in a Vapor component.

## Versions

- `vue` 3.6.0-rc.20
- `vuetify` 4.4.1
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
