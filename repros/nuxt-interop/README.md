# Nuxt: a Vapor component with vue.vapor

`app/components/VdomCase.vue` and `app/components/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
`nuxt.config.ts` sets `vue.vapor`, so Nuxt adds `vaporInteropPlugin` on the client. The two components call `useState()`, which Nuxt imports for them.

`nuxt generate` renders the page on the server and writes it to `dist/`. The page then runs in the browser.
`app.cdnURL` is `./` and `experimental.payloadExtraction` is off, so the page has no absolute URLs and opens from any folder.

`nuxt` 4.7.1 depends on `vue` `^3.5.46`, which does not include 3.6.0-rc versions. `pnpm-workspace.yaml` overrides `vue` with the `vue` pin of `package.json`.
It also overrides `tar` with 8.1.10. `nuxt` installs `tar` 7.5.24 through `nitropack`, `@vercel/nft` and `@mapbox/node-pre-gyp`, and the advisories for `tar` 7 have a fix only in `tar` 8. The probe builds and passes with `tar` 8.1.10.

## Steps

```sh
pnpm install
pnpm build
npx serve dist
```

Open the page and compare the two components.

## Expected

The button shows `Count 0`.
A click changes it to `Count 1`.

## Actual

The Vapor component shows the count and changes it the same way as the VDOM component.

## Versions

- `vue` 3.6.0-rc.20
- `nuxt` 4.7.1
