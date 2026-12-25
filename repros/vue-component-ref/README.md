# Vue: a template ref to a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
`src/App.vue` is a VDOM component. It has a template ref to each case, and after mount it reads `$el`, `$props`, `$attrs`, `$slots` and `$refs` through the ref. The app uses `createApp()` with `vaporInteropPlugin`. The rule is `vapor/component-ref-instance`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page and compare the two components.

## Expected

The page shows `P text object object object`: the root element, the prop `label`, and three objects.

## Actual

For the Vapor component, the page shows `none none undefined undefined undefined`. The ref has none of the five properties. Vue logs no error.

## Versions

- `vue` 3.6.0-rc.21
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
