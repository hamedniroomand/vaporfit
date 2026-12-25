# Vue: v-memo in a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin`. The rule is `vapor/v-memo`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page and compare the two components.

## Expected

The paragraph has `v-memo="[count]"` and shows the count. A click changes `count`, and the paragraph shows `Count 1`.

## Actual

The Vapor component shows `Count 1` after the click, the same as the VDOM component. The Vapor compiler skips `v-memo` (`packages/compiler-vapor/src/transforms/vMemo.ts` in Vue 3.6.0-rc.21). It reports a warning, which `vite build` does not print. When the `v-memo` list has each value that the element shows, as here, the result is the same.

## Versions

- `vue` 3.6.0-rc.21
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
