---
'vaporfit': patch
---

The 3 library rows with no probe now have probes, verified with Vue 3.6.0-rc.20: nuxt 4.7.1, @nuxt/ui 4.13.3 and @unhead/vue 3.5.5. Each probe passes, and the rows stay `unknown`, because their probes have depth D1. `nuxt-ui/as-child` has a probe: `UPopover` breaks with Vue 3.6.0-rc.14 and works with Vue 3.6.0-rc.15 and later, so a project with Vue 3.6.0-rc.15 or later gets no finding for it.

The Reka UI helpers have probes. `useForwardProps()` and `useForwardPropsEmits()` forward nothing in a Vapor component (`reka-ui/forward-props`), and `useForwardExpose()` throws (the new feature `reka-ui/forward-expose`). A component that uses one of them now gets an error finding and the interop verdict `blocked`. Before, the finding was `unknown`. The Reka UI row is `partial`.
