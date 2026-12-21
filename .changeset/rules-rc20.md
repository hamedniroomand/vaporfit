---
'vaporfit': patch
---

The 8 rules that were last checked with Vue 3.6.0-rc.14 or 3.6.0-rc.15 are now checked with Vue 3.6.0-rc.20, so each rule has the Vue version of the tool. Six of them have a probe that shows the failure in Chrome: `vapor/component-ref-instance`, `vapor/get-current-instance`, `vapor/missing-interop-plugin`, `vapor/slot-dry-run`, `vapor/v-memo` and `vapor/vnode-hook`. `vapor/options-api` and `vapor/nuxt-interop-only` link the Vue 3.6.0-rc.20 and Nuxt 4.7.1 source. No rule changes its result.
