# Vue: getCurrentInstance() in a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin`. The rule is `vapor/get-current-instance`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page and compare the two components.

## Expected

`getCurrentInstance()` returns the instance of the component. The page shows `instance number`.

## Actual

In the Vapor component, `getCurrentInstance()` returns `null`. The page shows `null none`. Vue logs no error.

## Versions

- `vue` 3.6.0-rc.20
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
