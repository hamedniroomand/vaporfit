# VueUse: useCurrentElement and useParentElement without a target

The files in `src/vdom` and `src/vapor` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page.

## Expected

`useCurrentElement()` gives the root element of its component, `p.current`. `useParentElement()` gives the parent of that element, `div.parent-box`.

## Actual

In the Vapor case, `useCurrentElement()` gives nothing, and the component with `useParentElement()` renders nothing. The console has `TypeError: Cannot read properties of null (reading 'proxy')`.

Without a target, `useCurrentElement` reads `getCurrentInstance().proxy.$el`, and `getCurrentInstance()` is `null` in a Vapor component. `useParentElement()` calls `useCurrentElement()`. `repros/vueuse-matrix` passes a template ref as the target, and that works.

## Versions

- `vue` 3.6.0-rc.20
- `@vueuse/core` 15.1.0
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
