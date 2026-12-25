# Floating UI: useFloating() in a Vapor component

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

A click on the button shows the floating element. `useFloating()` with `offset(8)` and `flip()` places it 8px below the button, aligned left, with `position: absolute`, and the element shows the placement `bottom-start`.

## Actual

The Vapor component places the floating element the same way as the VDOM component.

## Versions

- `vue` 3.6.0-rc.21
- `@floating-ui/vue` 2.0.2
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
