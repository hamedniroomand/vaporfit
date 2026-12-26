---
'vaporfit': patch
---

The CLI reports 21 more composables of Quasar 2.36.0 that break in a Vapor component. Before, a component that uses one of them was `ready`. `useFormChild` throws inside a `QForm`. `useInterval`, `useTimeout`, `useTick`, `useAnimationFrame`, `useEventListener`, `useKeyboardShortcut`, `useIdle`, `useBroadcastChannel`, `useWebSocket`, `useEventSource`, `useWebWorker`, `useWebWorkerFn`, `useObjectUrl` and `useFilePicker` do not clean up when the component unmounts. `useElementSize`, `useIntersection`, `useMutation`, `useDropZone`, `useScroll` and `useSoftFullscreen` do nothing without a `target`, and do not clean up with one.
