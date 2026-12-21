---
'vaporfit': patch
---

Six library rows that cited no evidence now have a probe each, verified with Vue 3.6.0-rc.20: ant-design-vue, @headlessui/vue, motion-v, @tanstack/vue-query, vee-validate and @vue/test-utils. The first five stay `unknown`, because their probes are `D1`. @vue/test-utils becomes `partial`: `mount()` of a Vapor component throws, and `mount()` of a VDOM parent with a Vapor child works. The CLI reports the feature `vue-test-utils/mount-vapor` where a `.vue` file imports `mount` from `@vue/test-utils`.
