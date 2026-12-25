# vee-validate: Form, Field and ErrorMessage in a Vapor component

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

A submit with an empty field shows `The email is required.`
A submit after text is typed into the field removes the message.

## Actual

The Vapor component shows and removes the message like the VDOM component.

## Versions

- `vue` 3.6.0-rc.21
- `vee-validate` 4.15.1
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
