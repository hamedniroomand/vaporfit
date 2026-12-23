# vee-validate: the D2 matrix for components and composables

A D2 probe. Each key of its result is one item of the matrix in `data/README.md`.

The files in `src/vdom` and `src/vapor` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page. In each case, use the buttons and inputs of each section in order, from top to bottom.

## Expected

Components:

- `props`: an `ErrorMessage` shows `first error`, then `second error` after its `name` changes.
- `events`: `Form` calls `@invalid-submit` with the errors of an empty required field, then `@submit` with the values.
- `v-model`: `Field` with `v-model` follows the parent value, and the parent follows the input.
- `attrs`: the class, the style, a `data-mode` that changes, and a `focus` listener on `Field` go to its input.
- `slots`: the default slot of `Form` shows `first`, then `second`.
- `scoped-slots`: the slot props of `Form` (`values`, `meta`) and of `Field` (`field`, `errorMessage`) change with the input.
- `slot-vnodes`: `ErrorMessage` with a slot and no `as` renders the slot content in place of its own element. With no slot, it renders a `span` with the role `alert`. `Field` with a slot and no `as` renders the slot content in place of its input.
- `provide-inject`: a `Field` inside a component of the case, inside `Form`, gives its value to the form.
- `template-ref`: a ref on `Form` sets a value, validates and reads the values.
- `user-component`: `Field` with `:as` set to a component of the case gives its value to the form.
- `unmount`: after a `Field` goes away, its input and its value go away.

Composables:

- `state`: `useForm` and `defineField` in one component show the values and `meta.dirty`, before and after the input changes.
- `inject`: `useField` in a child component, and `Field` in the component that calls `useForm`, find the form: the first submit gives their errors, and the second gives their values. A field that found no form would be missing from both.
- `lifecycle`: `useField` with `validateOnMount`, and `useForm` with `validateOnMount`, show their errors after the mount.
- `cleanup`: after the child with `useField` goes away, the submit no longer has its value.

These items are not in the probe:

- `instance` breaks: `useField`, `useFieldArray` and the other form composables do not find the form of a `useForm` call in the same component. `repros/vee-validate-same-component` shows it, and the feature `vee-validate/next-to-use-form` records it. `useField` with `syncVModel` or `modelPropName` also reads the instance: see `repros/vee-validate-sync-v-model`.
- `teleport`, `transition` and `directives` do not apply: vee-validate renders no `Teleport` and no `Transition`, and has no directives.
- `element-ref` does not apply: vee-validate takes no template refs or elements. `useField` and `defineField` give values and handlers that the template binds.
- `global-properties` does not apply: vee-validate has no app plugin.

## Actual

The Vapor component gives the same result as the VDOM component for each item in the probe.

## Versions

- `vue` 3.6.0-rc.20
- `vee-validate` 4.15.1
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
