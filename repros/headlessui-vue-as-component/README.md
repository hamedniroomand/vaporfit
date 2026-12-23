# @headlessui/vue: a component in `as` of MenuButton

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content, and so do `src/VdomBtn.vue` and `src/VaporBtn.vue`. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin`. Each case passes its own button component to `MenuButton` through `:as`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page. In each case, click Options, then press Escape.

## Expected

The menu opens and closes. After Escape, the focus goes back to the button: `BUTTON user-button menu-button`.

## Actual

In the Vapor case, the menu opens and closes, but the focus goes to `BODY`. Vue logs no error.

## Versions

- `vue` 3.6.0-rc.20
- `@headlessui/vue` 1.7.23
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
