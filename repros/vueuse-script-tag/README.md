# VueUse: useScriptTag after the unmount

The files in `src/vdom` and `src/vapor` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page. In each case, click Remove.

## Expected

`useScriptTag` adds a script tag, and the script runs once. When the component unmounts, the tag goes away.

## Actual

In the Vapor case, the script runs once, but the tag stays after the unmount. Vue logs no error.

`useScriptTag` removes the tag with `tryOnUnmounted`, which registers `onUnmounted` only when `getCurrentInstance()` gives an instance. In a Vapor component, it gives `null`.

## Versions

- `vue` 3.6.0-rc.21
- `@vueuse/core` 15.1.0
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
