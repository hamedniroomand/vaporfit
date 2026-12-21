# Nuxt UI: UPopover in a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin` and the Nuxt UI Vue plugin. `vite.config.js` adds the Nuxt UI Vite plugin with `router: false`.

`UPopover` puts its default slot in a Reka UI `PopoverTrigger` with `as-child`. Here the default slot is a `UButton`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page and compare the two components.

## Expected

The button has `aria-expanded`.
A click opens the popover.

## Actual

With `vue` 3.6.0-rc.15 and later, the Vapor component gives the same result as the VDOM component.

With `vue` 3.6.0-rc.14, the result is different. The button gets no `aria-expanded`. A click opens nothing.

## Versions

- `vue` 3.6.0-rc.20
- `@nuxt/ui` 4.13.3, which installs `reka-ui` 2.11.0
- `tailwindcss` 4.3.5
- `vue-router` 5.7.6
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
