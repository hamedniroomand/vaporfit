# reka-ui: useForwardPropsEmits() in a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
Each component is a wrapper of `CollapsibleRoot`, as a shadcn-vue component is: it forwards its props and its `update:open` event with `useForwardPropsEmits()`.
`src/App.vue` passes `default-open` to each component and shows the last `update:open` value under it.
The app uses `createApp()` with `vaporInteropPlugin`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page. Click each Toggle button.

## Expected

The collapsible is open after the mount, because the wrapper forwards `default-open`.
The click closes it, and the page shows `false`, the value of `update:open`.

## Actual

The VDOM component works as expected.
The Vapor component is closed after the mount, the click opens it, and the page still shows `none`: no `update:open` reaches the parent.
The console has the warning `No emitted event found. Please check component: undefined`.

`useForwardPropsEmits()` calls `useForwardProps()` and `useEmitAsProps()`. In `node_modules/reka-ui/dist/shared/`, both read the props and the emits of `getCurrentInstance()`, which returns null in a Vapor component, so they forward nothing.

## Versions

- `vue` 3.6.0-rc.21
- `reka-ui` 2.12.0
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
