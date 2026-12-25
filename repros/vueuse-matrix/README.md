# VueUse: the D2 matrix for composables

A D2 probe. Each key of its result is one item of the matrix in `data/README.md`.

The files in `src/vdom` and `src/vapor` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page. In each case, click Add, Widen and Remove.

## Expected

- `state`: `useCounter` shows 1, then 2.
- `inject`: `createInjectionState` gives `provided` to a component under its provider and `none` to a component with no provider. `provideLocal` and `injectLocal` in one component give `local`.
- `element-ref`: with a template ref as the target, `useElementBounding` and `useElementSize` give 80, then 120 after Widen. `useParentElement` gives `target-parent`, and `useCurrentElement` gives `box`.
- `cleanup`: a window event that `useEventListener` listens to counts 1, and `useIntervalFn` ticks. After Remove, the same event counts nothing more, and the interval stops.

These items are not in the probe:

- `lifecycle` breaks: `useScriptTag` keeps its script tag after the unmount. `repros/vueuse-script-tag` shows it, and the feature `vueuse/use-script-tag` records it.
- `instance` breaks: `useMounted` stays false. `repros/vueuse-use-mounted` shows it, and the feature `vueuse/use-mounted` records it. `useVModel` without `emit` and `useCurrentElement()` without a target also read the instance: see `repros/vueuse-vmodel-no-emit` and `repros/vueuse-current-element`.
- `global-properties` does not apply: `@vueuse/core` exports functions and has no plugin.

## Actual

The Vapor component gives the same result as the VDOM component for each item in the probe.

## Versions

- `vue` 3.6.0-rc.21
- `@vueuse/core` 15.1.0
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
