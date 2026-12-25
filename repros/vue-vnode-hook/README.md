# Vue: a @vue:mounted event on an element in a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin`. The rule is `vapor/vnode-hook`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page and compare the two components.

## Expected

The `@vue:mounted` handler of the paragraph runs. The page shows `yes`.

## Actual

In the Vapor component, the handler does not run. The page shows `no`. Vue logs no error. The Vapor compiler skips a `@vue:xxx` event on an element (`packages/compiler-vapor/src/transforms/vOn.ts` in Vue 3.6.0-rc.21). It reports a warning, which `vite build` does not print.

## Versions

- `vue` 3.6.0-rc.21
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
