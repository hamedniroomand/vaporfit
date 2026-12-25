# @headlessui/vue: Disclosure in a Vapor component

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

The panel is closed. A click on the button sets `aria-expanded` to `true` and shows the panel.

## Actual

The Vapor component opens the panel like the VDOM component.

## Versions

- `vue` 3.6.0-rc.21
- `@headlessui/vue` 1.7.23
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
