---
'vaporfit': patch
---

The CLI reports `$pinia` in a Vapor template: it is undefined there, so a component that reads it is blocked. Pinia 4.1.1 is `partial` in interop mode with Vue 3.6.0-rc.20. Its D2 probe shows that stores, getters, `storeToRefs`, the pinia that the app installs, and `$subscribe` and `$onAction` cleanup work in a Vapor component. The other rows did not change.
