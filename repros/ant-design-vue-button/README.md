# ant-design-vue: Button and Input in a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page and compare the two components.

## Expected

A click on the button sets the count to `1`.
Text typed into the input shows below it.

## Actual

The Vapor component shows the same count and text as the VDOM component.

## Versions

- `vue` 3.6.0-rc.21
- `ant-design-vue` 4.2.6
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
