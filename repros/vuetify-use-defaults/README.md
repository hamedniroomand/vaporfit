# Vuetify: `useDefaults()` throws in a Vapor component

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

The text is `from the defaults`, the value that `createVuetify()` sets for the component.

## Actual, in the Vapor component

The element is missing. The console reports `Error: [Vuetify] useDefaults must be called from inside a setup function`.

`useDefaults` reads the props of the vnode of `getCurrentInstance()`, which is `null` in a Vapor component.

## Versions

- `vue` 3.6.0-rc.20
- `vuetify` 4.4.1
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
