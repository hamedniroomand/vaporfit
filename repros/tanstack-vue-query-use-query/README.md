# @tanstack/vue-query: useQuery in a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin` and `VueQueryPlugin`.
Each component gets its own query key from the prop `side`, so the two components do not share a cache entry.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page and compare the two components.

## Expected

The element shows `item 1`. A click on Next changes the query key, and the element shows `item 2`.

## Actual

The Vapor component shows the same data as the VDOM component.

## Versions

- `vue` 3.6.0-rc.20
- `@tanstack/vue-query` 5.108.9
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
