# VueUse: useMounted

The files in `src/vdom` and `src/vapor` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page.

## Expected

`useMounted()` gives `true` after the mount.

## Actual

In the Vapor case, it stays `false`. Vue logs no error.

`useMounted` calls `onMounted` only when `getCurrentInstance()` gives an instance. In `@vue/runtime-core`, `getCurrentInstance()` returns `null` while a Vapor component runs its setup.

## Versions

- `vue` 3.6.0-rc.21
- `@vueuse/core` 15.1.0
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
