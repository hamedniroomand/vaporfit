# Sonner for Vue: Toaster and toast() in a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin`. Each case renders its own `Toaster` with an `id`, and its button calls `toast()` with that `toasterId`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page and compare the two components.

## Expected

A click on the button shows one toast with the text `Saved` and the side.

## Actual

The Vapor component shows one toast the same way as the VDOM component.

## Versions

- `vue` 3.6.0-rc.21
- `vue-sonner` 2.1.0
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
