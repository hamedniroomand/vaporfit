# vee-validate: useField with syncVModel in a Vapor component

The files in `src/vdom` and `src/vapor` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin`.

`Synced.vue` calls `useField('synced', undefined, { syncVModel: true })`, and its parent binds `v-model`. `Named.vue` calls `useField('named', undefined, { modelPropName: 'text' })`, and its parent binds `v-model:text`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page. In each case, click Type and Set for each component.

## Expected

- With `syncVModel`, the field starts with the value of the parent, `start`.
- With both options, Type in the component changes the value of the parent to `typed`, and Set in the parent changes the field to `outer`.

## Actual

The VDOM components show the expected result.

In the Vapor components:

- With `syncVModel`, the field starts empty.
- With both options, Type does not change the parent, and Set does not change the field.

The cause is in `dist/vee-validate.mjs`:

- The v-model sync of `useField` reads `vm.props` and calls `vm.emit` on `getCurrentInstance()`.
- With no instance, it stops.
- In a Vapor component, `getCurrentInstance()` returns `null` during setup.

## Versions

- `vue` 3.6.0-rc.21
- `vee-validate` 4.15.1
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
