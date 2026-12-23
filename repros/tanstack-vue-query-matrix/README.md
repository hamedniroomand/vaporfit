# @tanstack/vue-query: the D2 matrix for composables

A D2 probe. Each key of its result is one item of the matrix in `data/README.md`.

The files in `src/vdom` and `src/vapor` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin` and `VueQueryPlugin`.
Each case gets its own query keys from the prop `side`, so the two cases do not share a cache entry.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page. In each case, click Next, Save, Count, Remove and Count.

## Expected

- `state`: `useQuery` shows `item 1`, then `item 2` after Next changes its key. `useMutation` shows `idle none`, then `success saved x` after Save.
- `inject`: a component that calls `useQuery` finds the client of the app, which holds the value `app`. Under a parent component that provides its own `QueryClient` with `VUE_QUERY_CLIENT`, the same component finds that client, which holds `parent`. `useQuery` throws when it finds no client.
- `cleanup`: the query of a child has one observer. After Remove takes the child away, it has none.

These items are not in the probe, because they do not apply:

- `lifecycle`: `@tanstack/vue-query` registers no lifecycle hooks. Its composables stop their observers with `onScopeDispose`, which `cleanup` tests.
- `instance`: `@tanstack/vue-query` does not read the component instance. It finds the client with `inject`, which `inject` tests.
- `element-ref`: `@tanstack/vue-query` takes no template refs or elements.
- `global-properties`: `VueQueryPlugin` gives the client with `app.provide` and adds nothing to `app.config.globalProperties`.

## Actual

The Vapor component gives the same result as the VDOM component for each item in the probe.

## Versions

- `vue` 3.6.0-rc.20
- `@tanstack/vue-query` 5.108.9
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
