---
'vaporfit': patch
---

The CLI reports four parts of @vueuse/core 15.1.0 that break in a Vapor component with Vue 3.6.0-rc.20: `useMounted` stays false, `useVModel` without `emit` throws, `useCurrentElement()` and `useParentElement()` without a target throw, and `useScriptTag` keeps its tag after the unmount. A call with `emit` or with a target is not reported. @vueuse/core is `partial` in interop mode: its D2 probe shows the other parts of the matrix working.
