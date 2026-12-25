# Quasar: useDialogPluginComponent() throws in a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
Each component is a custom dialog for the Dialog plugin of Quasar, as the Quasar docs show it.
`src/App.vue` opens each component with `Dialog.create({ component })` and shows the value that `onOk()` gets.
The app uses `createApp()` with `vaporInteropPlugin`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page. Click each Open button, and then OK in the dialog.

## Expected

The dialog opens. The click on OK closes it, and the page shows `saved`.

## Actual

The VDOM component works as expected.
With the Vapor component, no dialog opens, and the page still shows `none`. The console has `TypeError: Cannot destructure property 'emit'`: `useDialogPluginComponent()` reads `emit` and `proxy` of `getCurrentInstance()`, which returns null in a Vapor component (`node_modules/quasar/src/composables/use-dialog-plugin-component/use-dialog-plugin-component.js`).

## Versions

- `vue` 3.6.0-rc.21
- `quasar` 2.36.0
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
