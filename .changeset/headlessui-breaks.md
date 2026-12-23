---
'vaporfit': patch
---

The CLI reports three parts of @headlessui/vue 1.7.23 that break in a Vapor component with Vue 3.6.0-rc.20: `as="template"` and `MenuItem` render nothing, and a component in `:as` of `MenuButton` loses the focus after Escape. A bound `as` is reported as `unknown`, and `as="div"` is not reported. @headlessui/vue is `partial` in interop mode: its D2 probe shows the other parts of the matrix working.
