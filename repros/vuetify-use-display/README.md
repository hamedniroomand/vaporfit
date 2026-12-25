# Vuetify: `useDisplay()` throws in a Vapor component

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

The text is `false`.

## Actual, in the Vapor component

The element is missing. The console reports `Error: [Vuetify] composables must be called from inside a setup function`.

The second argument of `useDisplay` is a component name. Without it, `useDisplay` reads the name from `getCurrentInstance()`, which is `null` in a Vapor component. `repros/vuetify-composables` passes a name, and that works.

## Versions

- `vue` 3.6.0-rc.21
- `vuetify` 4.4.1
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
