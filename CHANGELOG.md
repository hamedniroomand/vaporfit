# vaporfit

## 0.5.2

### Patch Changes

- [#94](https://github.com/hamedniroomand/vaporfit/pull/94) [`c8b329f`](https://github.com/hamedniroomand/vaporfit/commit/c8b329fba50e79dbf1816fcb5e5fff4a19db4088) - The CLI reports six composables that break in a Vapor component, because they read `getCurrentInstance()`, which is `null` there. Before, a component that uses one of them was `ready`. In radix-vue 1.9.17, `useForwardProps` and `useForwardPropsEmits` forward nothing, and `useForwardExpose` throws. In Quasar 2.36.0, `useSplitAttrs` and `useDialogPluginComponent` throw. In Element Plus 2.14.10, `useAttrs` of `element-plus` returns nothing. `useAttrs` of `vue` is not reported. radix-vue is `partial` in interop mode: two parts of it break, and `as-child` works with Vue 3.6.0-rc.15 or later.

- [#96](https://github.com/hamedniroomand/vaporfit/pull/96) [`c579836`](https://github.com/hamedniroomand/vaporfit/commit/c57983691d18b64035860fc621b79f3f84cf5221) - The CLI reports 21 more composables of Quasar 2.36.0 that break in a Vapor component. Before, a component that uses one of them was `ready`. `useFormChild` throws inside a `QForm`. `useInterval`, `useTimeout`, `useTick`, `useAnimationFrame`, `useEventListener`, `useKeyboardShortcut`, `useIdle`, `useBroadcastChannel`, `useWebSocket`, `useEventSource`, `useWebWorker`, `useWebWorkerFn`, `useObjectUrl` and `useFilePicker` do not clean up when the component unmounts. `useElementSize`, `useIntersection`, `useMutation`, `useDropZone`, `useScroll` and `useSoftFullscreen` do nothing without a `target`, and do not clean up with one.

## 0.5.1

### Patch Changes

- [#92](https://github.com/hamedniroomand/vaporfit/pull/92) [`529c28b`](https://github.com/hamedniroomand/vaporfit/commit/529c28b8030e8194c7c58128336ff894a4d7b454) - Use Vue 3.6.0-rc.21. All 75 probes give the same result as with Vue 3.6.0-rc.20. Each library row and each rule is verified with Vue 3.6.0-rc.21, and no row or rule changes its result.

- [#91](https://github.com/hamedniroomand/vaporfit/pull/91) [`dd01f21`](https://github.com/hamedniroomand/vaporfit/commit/dd01f21a916d25430dc0505db41a70704878304d) - The CLI reports three composables of Vuetify 4.4.1 that throw in a Vapor component with Vue 3.6.0-rc.21: `useDisplay` without a name, `useTheme` and `useDefaults`. Before, a component that uses one of them was `ready`. `useDisplay` with a name as its second argument works and is not reported. Vuetify is `partial` in interop mode: a new probe shows `useLocale`, `useRtl`, `useDate` and `useHotkey` working.

## 0.5.0

### Minor Changes

- [#89](https://github.com/hamedniroomand/vaporfit/pull/89) [`e952c8f`](https://github.com/hamedniroomand/vaporfit/commit/e952c8f52b3a5c45136c38c204ed0389bd039ddf) - An import feature in the data can name `withImport`, so that it matches only in a file that also imports one of the names from the package, and `withOption`, so that only a call with one of the keys in an object literal at an argument matches. The CLI reports such a call at its line. When it cannot read the options of the call, it reports the call with the level `unknown`.

### Patch Changes

- [#90](https://github.com/hamedniroomand/vaporfit/pull/90) [`7b92c34`](https://github.com/hamedniroomand/vaporfit/commit/7b92c346cb3f20940998bb10a90a50a0b19a37e7) - The CLI reports two parts of vee-validate 4.15.1 that break in a Vapor component with Vue 3.6.0-rc.20: `useField`, `useFieldArray` and the other form composables in the component that calls `useForm` find no form, and `useField` with `syncVModel` or `modelPropName` loses its v-model. `useField` in a child component, and `defineField` or `Field` next to `useForm`, are not reported. vee-validate is `partial` in interop mode: its D2 probe shows the other parts of the matrix working.

- [#86](https://github.com/hamedniroomand/vaporfit/pull/86) [`a59799c`](https://github.com/hamedniroomand/vaporfit/commit/a59799c02e831787615ced7534e34433cc316395) - TanStack Vue Query 5.108.9 is `ready` in interop mode with Vue 3.6.0-rc.20: its D2 probe shows each item of the matrix for composables that applies to it working in a Vapor component.

## 0.4.0

### Minor Changes

- [#84](https://github.com/hamedniroomand/vaporfit/pull/84) [`18ed935`](https://github.com/hamedniroomand/vaporfit/commit/18ed935e31091f9da68209e85e499bbb95efa80d) - An import match in the data can name `fewerArgumentsThan`. Then the CLI reports each call of the function with fewer arguments, at the call, and not the import. A call with a spread argument, or an import that the file never calls, is reported as `unknown`.

- [#82](https://github.com/hamedniroomand/vaporfit/pull/82) [`ff977ba`](https://github.com/hamedniroomand/vaporfit/commit/ff977ba10b4e5a206119848fffb437d3b1c28922) - A prop match in the data can name the `default` that a component gets when it leaves the prop out, so a use without the prop matches too. `@headlessui/vue/menu-item` uses it: the CLI reports a `MenuItem` without `as` or with `as="template"`, and no longer reports `<MenuItem as="a">`, which the D2 probe shows working.

- [#79](https://github.com/hamedniroomand/vaporfit/pull/79) [`e14b400`](https://github.com/hamedniroomand/vaporfit/commit/e14b400a3965fd7d7712ec37b3f5b3b07de05b93) - A prop feature in the data can name the values that break, for example `as="template"`. The CLI then reports the prop only with one of those values. When a prop has a bound value, the CLI cannot read it, so it reports the prop at the level `unknown`.

### Patch Changes

- [#78](https://github.com/hamedniroomand/vaporfit/pull/78) [`132fa6d`](https://github.com/hamedniroomand/vaporfit/commit/132fa6d8e5c7d414a2294fa0f29635e902cccf23) - The CLI reports `$pinia` in a Vapor template: it is undefined there, so a component that reads it is blocked. Pinia 4.1.1 is `partial` in interop mode with Vue 3.6.0-rc.20. Its D2 probe shows that stores, getters, `storeToRefs`, the pinia that the app installs, and `$subscribe` and `$onAction` cleanup work in a Vapor component. The other rows did not change.

- [#81](https://github.com/hamedniroomand/vaporfit/pull/81) [`204fabb`](https://github.com/hamedniroomand/vaporfit/commit/204fabbcdccd35192a9ac2e2897b731d8c7b0d1c) - The CLI reports three parts of @headlessui/vue 1.7.23 that break in a Vapor component with Vue 3.6.0-rc.20: `as="template"` and `MenuItem` render nothing, and a component in `:as` of `MenuButton` loses the focus after Escape. A bound `as` is reported as `unknown`, and `as="div"` is not reported. @headlessui/vue is `partial` in interop mode: its D2 probe shows the other parts of the matrix working.

- [#67](https://github.com/hamedniroomand/vaporfit/pull/67) [`0767bf3`](https://github.com/hamedniroomand/vaporfit/commit/0767bf320b1e9e38035f01669bac4a07fd81bae5) - The data has 5 more libraries, each with a probe that passes with Vue 3.6.0-rc.20: @floating-ui/vue 2.0.2, @tanstack/vue-virtual 3.14.4, @vueuse/integrations 15.1.0, vue-sonner 2.1.0 and @tiptap/vue-3 3.35.3. The rows are `unknown`, because their probes have depth D1. A project with one of these libraries now finds it under "Vue libraries with data".

- [#65](https://github.com/hamedniroomand/vaporfit/pull/65) [`353042b`](https://github.com/hamedniroomand/vaporfit/commit/353042bcf0446a70807adc30f7abdc79a25d6220) - The 3 library rows with no probe now have probes, verified with Vue 3.6.0-rc.20: nuxt 4.7.1, @nuxt/ui 4.13.3 and @unhead/vue 3.5.5. Each probe passes, and the rows stay `unknown`, because their probes have depth D1. `nuxt-ui/as-child` has a probe: `UPopover` breaks with Vue 3.6.0-rc.14 and works with Vue 3.6.0-rc.15 and later, so a project with Vue 3.6.0-rc.15 or later gets no finding for it.

  The Reka UI helpers have probes. `useForwardProps()` and `useForwardPropsEmits()` forward nothing in a Vapor component (`reka-ui/forward-props`), and `useForwardExpose()` throws (the new feature `reka-ui/forward-expose`). A component that uses one of them now gets an error finding and the interop verdict `blocked`. Before, the finding was `unknown`. The Reka UI row is `partial`.

- [#66](https://github.com/hamedniroomand/vaporfit/pull/66) [`746e5dc`](https://github.com/hamedniroomand/vaporfit/commit/746e5dc20fdbc81442928be7092cce67f95c9a6e) - The 8 rules that were last checked with Vue 3.6.0-rc.14 or 3.6.0-rc.15 are now checked with Vue 3.6.0-rc.20, so each rule has the Vue version of the tool. Six of them have a probe that shows the failure in Chrome: `vapor/component-ref-instance`, `vapor/get-current-instance`, `vapor/missing-interop-plugin`, `vapor/slot-dry-run`, `vapor/v-memo` and `vapor/vnode-hook`. `vapor/options-api` and `vapor/nuxt-interop-only` link the Vue 3.6.0-rc.20 and Nuxt 4.7.1 source. No rule changes its result.

- [#85](https://github.com/hamedniroomand/vaporfit/pull/85) [`414b3af`](https://github.com/hamedniroomand/vaporfit/commit/414b3affe66e06f1548a67d3ab6df23812b1e9c3) - The CLI reports four parts of @vueuse/core 15.1.0 that break in a Vapor component with Vue 3.6.0-rc.20: `useMounted` stays false, `useVModel` without `emit` throws, `useCurrentElement()` and `useParentElement()` without a target throw, and `useScriptTag` keeps its tag after the unmount. A call with `emit` or with a target is not reported. @vueuse/core is `partial` in interop mode: its D2 probe shows the other parts of the matrix working.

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
