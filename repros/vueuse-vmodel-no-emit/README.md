# VueUse: useVModel without emit

The files in `src/vdom` and `src/vapor` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page. In each case, click Change.

## Expected

`Field` calls `useVModel(props)` with no `emit`. A write to the model emits `update:modelValue`, so the parent shows `changed`.

## Actual

In the Vapor case, the parent keeps `start`, and the console has `TypeError: p is not a function`.

With no `emit`, `useVModel` takes the emit of `getCurrentInstance()`, which is `null` in a Vapor component. `repros/vueuse-composables` passes `emit` as the third argument, and that works.

## Versions

- `vue` 3.6.0-rc.20
- `@vueuse/core` 15.1.0
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
