# motion-v: animate in a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin`.
`@vueuse/core` is a peer dependency of `motion-v`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page and compare the two components.

## Expected

The box has opacity `1`. A click on Toggle animates the box to opacity `0.5`.

## Actual

The Vapor component animates the box like the VDOM component.

## Versions

- `vue` 3.6.0-rc.20
- `motion-v` 2.15.0
- `@vueuse/core` 15.1.0
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
