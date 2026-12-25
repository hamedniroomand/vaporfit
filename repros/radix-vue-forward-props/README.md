# radix-vue: useForwardProps() and useForwardPropsEmits() in a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
Each component is a wrapper of `CollapsibleRoot`, as a shadcn-vue component is. The first collapsible gets the props and the `update:open` event of the wrapper through `useForwardPropsEmits()`. The second one gets the props through `useForwardProps()`.
`src/App.vue` passes `default-open` to each component and shows the last `update:open` value under it.
The app uses `createApp()` with `vaporInteropPlugin`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page. Click the first Toggle button of each component.

## Expected

The two collapsibles are open after the mount, because the wrapper forwards `default-open`.
The click closes the first one, and the page shows `false`, the value of `update:open`.

## Actual

The VDOM component works as expected.
In the Vapor component, the two collapsibles are closed after the mount. The click opens the first one, and the page still shows `none`: no `update:open` reaches the parent.

In `node_modules/radix-vue/dist/index.js`, the two functions read the props and the emits of `getCurrentInstance()`, which returns null in a Vapor component, so they forward nothing.

## Versions

- `vue` 3.6.0-rc.21
- `radix-vue` 1.9.17
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
