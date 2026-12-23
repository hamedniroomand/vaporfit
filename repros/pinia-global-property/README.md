# pinia: $pinia in a Vapor template

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin` and Pinia. Pinia adds `$pinia` to `app.config.globalProperties`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page.

## Expected

The template reads `$pinia`. The page shows `found`.

## Actual

In the Vapor component, `$pinia` is not available. The page shows `missing`. Vue logs no error.

## Versions

- `vue` 3.6.0-rc.20
- `pinia` 4.1.1
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
