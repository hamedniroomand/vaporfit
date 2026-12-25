# pinia: the D2 matrix for composables

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content, and so do `src/VdomUser.vue` and `src/VaporUser.vue`. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin` and installs one pinia, `appPinia` in `src/pinias.js`.
Each side has its own setup store, so the two sides do not share state.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page. In each case, click Inc, then Hide, then Inc from outside.

## Expected

The `probe.mjs` keys are the items of the D2 matrix in `data/README.md`.

- `state`: the count and the getter show `0 0`, then `1 2` after Inc. `storeToRefs` gives the count.
- `inject`: each case makes another pinia active, then uses its store. Pinia finds the pinia of the app through `inject()` in the component, so the store is in `appPinia`, and the page shows `app`. When `inject()` finds nothing, Pinia takes the active pinia, and the page shows `other`.
- `cleanup`: `$subscribe` and `$onAction` count one mutation and one action while the user component is mounted. After Hide, an action from outside changes the count to 2 and the two counts stay at 1: the subscriptions stopped with the component.

These items are not in the probe:

- `global-properties` breaks: `$pinia` is undefined in a Vapor template. `repros/pinia-global-property` shows it, and the feature `pinia/global-properties` in `data/libraries/pinia.json` records it.
- `lifecycle` does not apply: Pinia registers no lifecycle hooks in a component. `pinia/dist/pinia.js` imports no lifecycle hook from `vue`.
- `instance` does not apply: in `pinia/dist/pinia.js`, `useStore()` calls `getCurrentInstance()` only when `process.env.NODE_ENV !== "production"`, to show the stores of a component in the devtools.
- `element-ref` does not apply: Pinia takes no element refs.

## Actual

The Vapor component gives the same result as the VDOM component for each item in the probe.

## Versions

- `vue` 3.6.0-rc.21
- `pinia` 4.1.1
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
