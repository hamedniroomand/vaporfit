# Vue: a call of a slot function in a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
`src/VdomParent.vue` and `src/VaporParent.vue` pass `src/Child.vue` in the default slot of the case. The two parents also differ only in the `vapor` attribute. `src/Child.vue` is a Vapor component, and it counts how many times its setup runs. The case calls `slots.default()` to check that the slot has content, and then renders `<slot />`. The app uses `createApp()` with `vaporInteropPlugin`. The rule is `vapor/slot-dry-run`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page and compare the two components.

## Expected

The call of `slots.default()` makes vnodes and does not run the setup of the child. The setup runs one time, and the page shows one child.

## Actual

In the Vapor component, the call of `slots.default()` runs the setup of the child. The setup runs two times. The page shows one child. Vue logs no error.

With a VDOM child in `src/Child.vue`, the setup runs one time in both components.

## Versions

- `vue` 3.6.0-rc.20
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
