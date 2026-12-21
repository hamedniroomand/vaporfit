# vaporfit

## 0.3.0

### Minor Changes

- [#42](https://github.com/hamedniroomand/vaporfit/pull/42) [`c5b7eb9`](https://github.com/hamedniroomand/vaporfit/commit/c5b7eb99a70218d675205a6a2cedc6179e44b5b6) - Each library file has a `name`, the title of the library README. Tested evidence needs `what`. `interop.status` now follows rules in `data/README.md`: the data check computes it from the probes and fails on another value, on a probe that expects the wrong result, and on a probe with another Vue version than `verified.vue`. With these rules, 11 rows change status. naive-ui, pinia, @vueuse/core and reka-ui become `unknown`: their probes are D1 and nothing breaks on Vue 3.6.0-rc.20. floating-vue, @formkit/auto-animate, maska, quasar, vuetify, @vueuse/components and @vueuse/motion become `broken`: a probe shows a feature that breaks and no probe shows a part that works. The CLI findings do not change.

### Patch Changes

- [#49](https://github.com/hamedniroomand/vaporfit/pull/49) [`02b0310`](https://github.com/hamedniroomand/vaporfit/commit/02b03101eb4cc41ca2407fbb7326625d70f44832) - Six library rows that cited no evidence now have a probe each, verified with Vue 3.6.0-rc.20: ant-design-vue, @headlessui/vue, motion-v, @tanstack/vue-query, vee-validate and @vue/test-utils. The first five stay `unknown`, because their probes are `D1`. @vue/test-utils becomes `partial`: `mount()` of a Vapor component throws, and `mount()` of a VDOM parent with a Vapor child works. The CLI reports the feature `vue-test-utils/mount-vapor` where a `.vue` file imports `mount` from `@vue/test-utils`.

- [#44](https://github.com/hamedniroomand/vaporfit/pull/44) [`b96298a`](https://github.com/hamedniroomand/vaporfit/commit/b96298a4e0c5528fe7942990c0c0fe7b426c329f) - Use oxc-parser 0.163.0. The optional peer dependency `@vitejs/devtools-kit` also accepts 0.9. When `devframe` and `@devframes/agentic` are not installed, `vaporfit mcp` names version 1.5.0 of both.

- [#37](https://github.com/hamedniroomand/vaporfit/pull/37) [`b4928d8`](https://github.com/hamedniroomand/vaporfit/commit/b4928d806cb3a2991c567968c5ad6b7155fa4c1d) - Use Vue 3.6.0-rc.20. The 37 probes of that time give the same result as with Vue 3.6.0-rc.15. In this release, all 44 probes run with Vue 3.6.0-rc.20, and the 22 library rows that have probes and the 4 rules with a probe are verified with it. The 3 rows with no probe (nuxt, @nuxt/ui and @unhead/vue) and the other 8 rules keep the Vue version of their last check, and the library table marks the 3 rows as stale.

- [#55](https://github.com/hamedniroomand/vaporfit/pull/55) [`cc350a3`](https://github.com/hamedniroomand/vaporfit/commit/cc350a3c2ec6659d842353397efc2aaf181eeee0) - 12 library rows move to newer versions: element-plus 2.14.10, @formkit/auto-animate 0.11.0, maska 3.3.0, pinia 4.1.1, primevue 5.0.6, quasar 2.36.0, reka-ui 2.12.0, vue-i18n 11.5.2, vue-router 5.7.6, vuetify 4.4.1, @vueuse/components 15.1.0 and @vueuse/core 15.1.0. The weekly data check ran each probe of these rows with the new version and Vue 3.6.0-rc.20, and each probe gave its expected result. No status changes.

## 0.2.0

### Minor Changes

- [#17](https://github.com/hamedniroomand/vaporfit/pull/17) [`a687a18`](https://github.com/hamedniroomand/vaporfit/commit/a687a18dffffc00b728d072d8ff8058655b2306e) - The page of `vaporfit ui` and `vaporfit report` has a new design. The summary shows each tier with a bar, the plugin state, the top blockers and the blocked components. The component list puts blocked components first, and you can search it and filter it by tier, verdict and rule. The page of one component groups the findings by rule and shows the chain and the links to the probes, issues and sources. The page uses the fonts and the colors of the docs site, and the filters are in the address of the page.

- [#14](https://github.com/hamedniroomand/vaporfit/pull/14) [`6b2dfd9`](https://github.com/hamedniroomand/vaporfit/commit/6b2dfd93ba529815c4b32a87c8c8b31d824e852c) - A library feature in the data can have `fixedInVue`, the first Vue version that fixes it. A project with that Vue version or a later one gets no finding for the feature. A project with an older Vue version keeps the finding, and the message adds a sentence such as "Vue `3.6.0-rc.15` fixes this." When vaporfit cannot read the Vue version of the project, it keeps the finding. The library table on the docs site shows the fix version. A note after a data message, also the existing note about a newer library version, now comes after a period.

- [#15](https://github.com/hamedniroomand/vaporfit/pull/15) [`1ee39d7`](https://github.com/hamedniroomand/vaporfit/commit/1ee39d79f779d0f8fa7fae80294879830f6e34f7) - Use Vue 3.6.0-rc.15. Vue 3.6.0-rc.15 fixes `as-child` in a Vapor component, so `reka-ui/as-child`, `reka-ui/as-child-other` and `radix-vue/as-child` give no finding for a project with Vue 3.6.0-rc.15 or later. A project with an older Vue version keeps the finding. Two new probes check `as-child` through a VDOM wrapper and on `TabsTrigger`. The 16 library rows that have probes, and the 10 rules with a probe or a source check, are verified with Vue 3.6.0-rc.15. The other rows and rules keep Vue 3.6.0-rc.14.

## 0.1.1

### Patch Changes

- [#9](https://github.com/hamedniroomand/vaporfit/pull/9) [`a4fcd1a`](https://github.com/hamedniroomand/vaporfit/commit/a4fcd1a620f5d4ac92822f52514160ca8d6fd5e1) - Read the `app.component()` registrations one time in each run, and parse only the files that can have them. A project with large generated or vendor files is faster to check.

- [#9](https://github.com/hamedniroomand/vaporfit/pull/9) [`a4fcd1a`](https://github.com/hamedniroomand/vaporfit/commit/a4fcd1a620f5d4ac92822f52514160ca8d6fd5e1) - The `vapor/async-setup` message now says `createVaporApp()` in place of Vapor. The probe shows the failure only in `createVaporApp()`, and the rule is for the pure tier only.

- [#9](https://github.com/hamedniroomand/vaporfit/pull/9) [`a4fcd1a`](https://github.com/hamedniroomand/vaporfit/commit/a4fcd1a620f5d4ac92822f52514160ca8d6fd5e1) - In a Nuxt project, do not examine the children and the top-level `await` of a component for the pure tier, because Nuxt supports interop mode only. The text report shows the Nuxt finding one time. The JSON report still has this finding for each component.

- [#9](https://github.com/hamedniroomand/vaporfit/pull/9) [`a4fcd1a`](https://github.com/hamedniroomand/vaporfit/commit/a4fcd1a620f5d4ac92822f52514160ca8d6fd5e1) - Read a props type that a component imports with a relative path. Before, the tool reported a compile error and the verdict `unknown` for this component. A props type from a path alias or a package still gives a compile error. In a long run, such as `vaporfit ui`, a changed type file is read again.

## 0.1.0

### Minor Changes

- [`f6bfc9b`](https://github.com/hamedniroomand/vaporfit/commit/f6bfc9bae0c7fa7816fed05970afe404270c68ec) - First release of the interop check, the router and i18n codemods, the read-only MCP server, the local UI, the static report, the Vite DevTools panel, and the pure Vapor tier.
