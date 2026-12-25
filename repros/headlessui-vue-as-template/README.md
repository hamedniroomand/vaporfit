# @headlessui/vue: as="template" and MenuItem

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page. In each case, click Details, then click Options.

## Expected

`DisclosureButton as="template"` renders the button of the slot, and a click opens the panel. `MenuItem` renders as a template by default, so the menu shows the two links Edit and Copy.

## Actual

In the Vapor case, no button renders, and the menu shows no item. Both `MenuItem` have no `as`, so they render as a template. The console has `Error: Passing props on "template"!` for `DisclosureButton` and for each `MenuItem`.

When Headless UI renders as a template, it reads the vnodes of the default slot and passes its props to the first one. It checks that the type of that vnode is a string, an object or a function. In a Vapor component, `renderSlot` in `@vue/runtime-core` gives one vnode of the type `VaporSlot`, a symbol, so Headless UI throws.

## Versions

- `vue` 3.6.0-rc.21
- `@headlessui/vue` 1.7.23
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
