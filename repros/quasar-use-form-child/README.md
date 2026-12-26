# Quasar: useFormChild() throws in a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
Each component is a custom field that joins the `QForm` around it with `useFormChild()`, as the Quasar docs show it. The field is valid only when it has a text.
`src/App.vue` puts each component in a `QForm` and shows the event that the form emits.
The app uses `createApp()` with `vaporInteropPlugin`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page. Click each Submit button and leave the fields empty.

## Expected

Each form has its field. The click shows `validation-error`, because the field is empty.

## Actual

The VDOM component works as expected.
The Vapor component renders nothing, and the click shows `submit`: the form has no field to validate. The console has `TypeError: Cannot destructure property 'props'`: inside a `QForm`, `useFormChild()` reads `props` and `proxy` of `getCurrentInstance()`, which returns null in a Vapor component (`node_modules/quasar/src/composables/use-form/use-form-child.js`).

## Versions

- `vue` 3.6.0-rc.21
- `quasar` 2.36.0
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
