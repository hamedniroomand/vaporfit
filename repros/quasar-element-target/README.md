# Quasar: composables that watch an element in a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
Each component uses 6 composables of Quasar: `useDropZone`, `useElementSize`, `useIntersection`, `useMutation`, `useScroll` and `useSoftFullscreen`. It calls each one with no `target`, which means the root element of the component, and with a template ref. It also calls each one except `useSoftFullscreen` with an element of `src/App.vue`.
`src/App.vue` counts the calls of each composable while the component is mounted and after it is removed.
The app uses `createApp()` with `vaporInteropPlugin`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page. In each case, click Full screen, scroll the page, and click Remove. Then scroll the page again.

## Expected

While the component is mounted, each composable calls its function for each target.
After the component is removed, no composable calls its function, and the box is gone from the page.

## Actual

The VDOM component works as expected.
In the Vapor component:

- With no `target`, no composable does anything. It finds no root element.
- With the element of `src/App.vue`, each composable works, and it goes on after the component is removed.
- With a template ref, each composable works while the component is mounted. After it is removed, `useIntersection` calls its function once more, and `useScroll` goes on.
- When the component is removed in the full screen mode, `useSoftFullscreen` leaves the box in the body of the page.

Vue logs no error. The composables take the root element from `getCurrentInstance()`, and they register `onBeforeUnmount` only when it gives an instance. In a Vapor component, it gives `null`. See `getTargetElement()` in `node_modules/quasar/src/utils/private.vm/vm.js` and for example `node_modules/quasar/src/composables/use-element-size/use-element-size.js`.

## Versions

- `vue` 3.6.0-rc.21
- `quasar` 2.36.0
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
