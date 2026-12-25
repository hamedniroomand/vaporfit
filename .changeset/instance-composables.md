---
'vaporfit': patch
---

The CLI reports six composables that break in a Vapor component, because they read `getCurrentInstance()`, which is `null` there. Before, a component that uses one of them was `ready`. In radix-vue 1.9.17, `useForwardProps` and `useForwardPropsEmits` forward nothing, and `useForwardExpose` throws. In Quasar 2.36.0, `useSplitAttrs` and `useDialogPluginComponent` throw. In Element Plus 2.14.10, `useAttrs` of `element-plus` returns nothing. `useAttrs` of `vue` is not reported. radix-vue is `partial` in interop mode: two parts of it break, and `as-child` works with Vue 3.6.0-rc.15 or later.
