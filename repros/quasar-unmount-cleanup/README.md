# Quasar: composables that do not stop when a Vapor component unmounts

`src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
Each component uses 14 composables of Quasar: `useAnimationFrame`, `useBroadcastChannel`, `useEventListener`, `useEventSource`, `useFilePicker`, `useIdle`, `useInterval`, `useKeyboardShortcut`, `useObjectUrl`, `useTick`, `useTimeout`, `useWebSocket`, `useWebWorker` and `useWebWorkerFn`.
`src/App.vue` counts the calls of each composable while the component is mounted and after it is removed. It sends a window event and a channel message each 100 ms. The URLs of `useWebSocket` and `useEventSource` have no server, so the two composables try to connect again after 100 ms.
The app uses `createApp()` with `vaporInteropPlugin`.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page. In each case, press K, move the mouse, and click Remove. Then press K and move the mouse again.
`probe.mjs` also leaves the file picker open during the unmount. By hand, the dialog of the browser is in the way.

## Expected

While the component is mounted, 12 composables call their function. `useObjectUrl` gives a URL that loads, and `useFilePicker` opens a file picker.
After the component is removed, no composable calls its function. The object URL is revoked, and the promise of the file picker settles.

## Actual

The VDOM component works as expected.
The Vapor component does the same while it is mounted. After it is removed, the 12 composables still call their function: the interval, the listeners and the worker go on until the page closes, and the socket and the event source connect again. The object URL still loads, and the promise of the file picker never settles. Vue logs no error.

Each composable registers `onBeforeUnmount` only when `getCurrentInstance()` gives an instance. In a Vapor component, it gives `null`. See for example `node_modules/quasar/src/composables/use-interval/use-interval.js`.

## Versions

- `vue` 3.6.0-rc.21
- `quasar` 2.36.0
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
