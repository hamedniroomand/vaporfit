# Vue: a Vapor component in a createApp() app without vaporInteropPlugin

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
`src/main.js` mounts each case in its own app made with `createApp()`, and no app installs `vaporInteropPlugin`. The rule is `vapor/missing-interop-plugin`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page and compare the two components.

## Expected

The button shows `Count 0`. A click changes it to `Count 1`.

## Actual

The Vapor component renders nothing. In this production build, Vue logs no error and no warning.

In a development build (`NODE_ENV=development vite build --mode development`), Vue warns that the vapor-in-vdom interop was not installed, and the mount throws `Cannot read properties of undefined (reading 'mount')`.

## Versions

- `vue` 3.6.0-rc.20
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
