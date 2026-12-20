---
'vaporfit': minor
---

Each library file has a `name`, the title of the library README. Tested evidence needs `what`. `interop.status` now follows rules in `data/README.md`: the data check computes it from the probes and fails on another value, on a probe that expects the wrong result, and on a probe with another Vue version than `verified.vue`. With these rules, 11 rows change status. naive-ui, pinia, @vueuse/core and reka-ui become `unknown`: their probes are D1 and nothing breaks on Vue 3.6.0-rc.20. floating-vue, @formkit/auto-animate, maska, quasar, vuetify, @vueuse/components and @vueuse/motion become `broken`: a probe shows a feature that breaks and no probe shows a part that works. The CLI findings do not change.
