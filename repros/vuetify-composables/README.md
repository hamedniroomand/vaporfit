# Vuetify: composables in a Vapor component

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

The display is mobile after the window gets narrow.
A click changes the locale to `fa`, and the direction to right to left.
The year of the date is `2026`.
The hotkey adds 1.

## Actual

The Vapor component does the same work as the VDOM component.

`useDisplay` gets a component name as its second argument. Without the name it throws: `repros/vuetify-use-display`.

## Versions

- `vue` 3.6.0-rc.20
- `vuetify` 4.4.1
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
