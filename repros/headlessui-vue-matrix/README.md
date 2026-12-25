# @headlessui/vue: the D2 matrix for components

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content, and so do `src/VdomWrapper.vue` and `src/VaporWrapper.vue`. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page and run `probe.mjs` against each case, or follow the steps under Expected by hand.

## Expected

The `probe.mjs` keys are the items of the D2 matrix in `data/README.md`.

- `props`: Select B sets `selected-index` of `TabGroup`, and panel B shows. Two `MenuItem` with `as="a"` render as links when the menu opens, and Escape closes it.
- `events`: a click on tab A emits `change` with `0`, and panel A shows.
- `v-model`: a click on `Switch` sets the parent value to `true`, and Disable sets it back to `false` and the switch follows.
- `attrs`: the class `extra`, a style, `data-test="yes"` and a click listener on `DisclosureButton` reach the button. `data-mode` changes from `first` to `second` after Rename.
- `slots`: Rename changes the button text from Details to More.
- `scoped-slots`: the `open` slot prop of `Disclosure` goes from closed to open.
- `provide-inject`: `DisclosureButton` sits in a wrapper component inside `Disclosure` and still opens the panel.
- `teleport`: `Dialog` renders its panel in the body, outside the case, and removes it on Close.
- `transition`: `TransitionRoot` keeps the element during the leave transition, removes it after, and shows it again.
- `template-ref`: a ref on `Switch` gives `el` and `$el`, the button.
- `unmount`: Remove takes away an open dialog: the panel goes, and the scroll lock on `<html>` goes too.
These items are not in the probe:

- `slot-vnodes` breaks: `as="template"` and `MenuItem` render nothing in a Vapor component. `repros/headlessui-vue-as-template` shows it, and the features `headlessui-vue/as-template` and `headlessui-vue/menu-item` record it.
- `user-component` breaks: with a component in `:as` of `MenuButton`, Escape moves the focus to the body. `repros/headlessui-vue-as-component` shows it, and the feature `headlessui-vue/as-component` records it.
- `directives` does not apply: @headlessui/vue has no directives.

## Actual

The Vapor component gives the same result as the VDOM component for each item in the probe.

## Versions

- `vue` 3.6.0-rc.21
- `@headlessui/vue` 1.7.23
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
