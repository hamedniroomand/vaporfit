# reka-ui: useForwardExpose() in a Vapor component

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
Each component calls `useForwardExpose()` and passes `forwardRef` to `CollapsibleRoot`, as a reka-ui wrapper does.
The app uses `createApp()` with `vaporInteropPlugin`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page. Click each Toggle button.

## Expected

Each component renders the collapsible, and the click opens it.

## Actual

The VDOM component works as expected.
The Vapor component renders nothing. The console has `TypeError: Cannot read properties of null (reading 'exposed')`: `useForwardExpose()` reads `instance.exposed`, and `getCurrentInstance()` returns null in a Vapor component.

## Versions

- `vue` 3.6.0-rc.20
- `reka-ui` 2.12.0
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
