# @vue/test-utils: mount() of a VDOM parent with a Vapor child

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
`src/VaporParent.vue` and `src/VdomParent.vue` are VDOM components. `VaporParent` renders `VaporCase`, and `VdomParent` renders `VdomCase`.
The probe has no `App.vue`. `src/main.js` calls `mount()` from `@vue/test-utils` in the browser, once for each parent, with `vaporInteropPlugin` as a global plugin. Each call clicks the button of the child with `trigger()` and reads the count with `text()`.
`@vue/compiler-dom` and `@vue/server-renderer` are peer dependencies of `@vue/test-utils`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page and run `await window.cases.vdom()` and `await window.cases.vapor()` in the console.

## Expected

Each call returns `{ before: '0', after: '1' }`.

## Actual

The call for the parent with the Vapor child returns the same result as the call for the parent with the VDOM child.

## Versions

- `vue` 3.6.0-rc.20
- `@vue/test-utils` 2.6.0
- `@vue/compiler-dom` 3.6.0-rc.20
- `@vue/server-renderer` 3.6.0-rc.20
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
