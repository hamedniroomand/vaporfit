# Element Plus: useAttrs() is empty in a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
Each component is a wrapper of `ElInput` with `inheritAttrs: false`. It passes on the attributes and the listeners of its parent with `useAttrs()` of Element Plus, not of Vue.
`src/App.vue` passes a `placeholder` and an `input` listener to each component and shows the last value of the listener under it.
The app uses `createApp()` with `vaporInteropPlugin`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page. Type `Ada` in each input.

## Expected

Each input has the placeholder `Name`, and the page shows `Ada`.

## Actual

The VDOM component works as expected.
In the Vapor component, the input has no placeholder, and the page still shows `none`. There is no error, but the console has the warning `[use-attrs] getCurrentInstance() returned null. useAttrs() must be called at the top of a setup function`.

In `node_modules/element-plus/es/hooks/use-attrs/index.mjs`, `useAttrs()` returns an empty object when `getCurrentInstance()` returns null, as it does in a Vapor component.

## Versions

- `vue` 3.6.0-rc.21
- `element-plus` 2.14.10
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
