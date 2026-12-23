# Data files

Schema version 0 is unstable.

Each file is JSON.
Each file has the field `schemaVersion`.
The value of `schemaVersion` is `0`.
The directory `rules` has one file for each rule.
The directory `libraries` has one file for each library.
The loader rejects a file when a field is missing.
The loader rejects a file when a field has the wrong type.

The data check, `vpx scripts/check-data.ts`, runs the loader and then rejects:

- a field that this file does not list, for example a typo of a field name;
- a version that is not exact, for example `^1.2.0` in `verified.version`;
- a date that is not `YYYY-MM-DD`, and a URL that is not https;
- a library file whose name is not the package name without `@`, with `__` for the `/`;
- a feature id that one file uses twice;
- a row or a feature without evidence. See "Evidence".

## Rule file

| Field           | Content                                                    |
| --------------- | ---------------------------------------------------------- |
| `schemaVersion` | `0`                                                        |
| `id`            | A string. The id is stable.                                |
| `title`         | A string.                                                  |
| `tiers`         | A list. Each item is `interop` or `pure`.                  |
| `failure`       | `compile`, `runtime-error`, `silent`, or `none`.           |
| `detection`     | `static`, `data`, or `none`.                               |
| `fix`           | A string or `null`. `null` means that the rule has no fix. |
| `verified.vue`  | A string. The string is the Vue version of the check.      |
| `verified.date` | A string. The string is the date of the check.             |
| `sources`       | A list of strings. Each string is a URL.                   |

A rule file has no field `verified.version`.

## Library file

| Field              | Content                                                                   |
| ------------------ | ------------------------------------------------------------------------- |
| `schemaVersion`    | `0`                                                                       |
| `package`          | A string. The string is the package name.                                 |
| `name`             | A string. The title of the library README, for example `Reka UI`.         |
| `repository`       | A string. The string is the repository URL.                               |
| `verified.version` | A string. The string is the library version of the check.                 |
| `verified.vue`     | A string. The string is the Vue version of the check.                     |
| `verified.date`    | A string. The string is the date of the check.                            |
| `declared`         | An object or `null`. `null` means that the maintainers made no statement. |
| `interop.status`   | `works`, `partial`, `broken`, or `unknown`. See "Interop status".         |
| `interop.evidence` | A list of evidence objects.                                               |
| `pure`             | An object or absent. The object has the same fields as `interop`.         |
| `features`         | A list of feature objects.                                                |
| `notes`            | A string. This field can be absent.                                       |

`name` is the title of the README of the library. When that title is the package name, `name` is the package name. `name` and `what` have text, no space at the start or the end, and no `|`, `<` or `>`. Two files cannot have the same `name`.

## Interop status

The evidence sets `interop.status`. The data check computes the status from the evidence and fails when the file has a different value. A maintainer statement does not set the status.

The check looks at each feature with the Vue version in `verified.vue`:

- A feature is **fixed** when `fixedInVue` is that version or an older one.
- A feature **breaks** when it is not fixed, its status is `broken` or `partial`, and its evidence has a probe.
- A feature **works** when it is not fixed and its status is `works`.
- Any other feature is **reported**. A report is not a confirmed break.

A **working probe** is a probe in `interop.evidence`, or a probe of a feature that works or is fixed.

| `interop.status` | Rule                                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------------------ |
| `broken`         | At least one feature breaks, and no working probe shows another part of the library working.           |
| `partial`        | At least one feature breaks, and at least one working probe shows another part of the library working. |
| `works`          | No feature breaks or is reported, and an interop probe has depth D2 or D3.                             |
| `unknown`        | No feature breaks, and a feature is reported or no interop probe has depth D2 or D3.                   |

The four rules cover each row once. A row with `D1` probes only is `unknown`, also when each probe passes.

`broken` does not mean that each part of the library breaks. It means that a tested part breaks and no tested part works. Parts that no probe tests are not tested.

The docs pages and the badges show a label for the Vue version of the tool: `ready` for `works`, `partial`, `blocked` for `broken`, and `unknown`. A row whose `verified.vue` is not the Vue version that vaporfit checks is `unknown`, whatever its evidence.

### Probes of a row

The data check also reads each probe that a row names:

- A probe in `interop.evidence` expects `works`.
- A probe of a feature that breaks expects `breaks`.
- A probe of a feature that works or is fixed expects `works`.
- Each probe pins the library version in `verified.version` and the Vue version in `verified.vue`. The probe then installs what the row names.
- A probe can pin another package of the Vue repository, for example `@vue/server-renderer` for `@vue/test-utils`. That pin is the version in `verified.vue` too. `vp run bump-vue` changes these pins with the `vue` pin.

### Maintainer statement

The field `declared` has these fields.

| Field   | Content                                                               |
| ------- | --------------------------------------------------------------------- |
| `scope` | `full`, `partial`, or `interop-only`.                                 |
| `since` | A string or `null`. The string is the first version in the statement. |
| `url`   | A string. The string is the URL of the statement.                     |
| `quote` | A string. The string is the maintainer text.                          |

`full` means that the statement covers the library.
`partial` means that the statement covers only some parts.
`interop-only` means that the statement covers only the interop tier.

### Pure object

The field `pure` can be absent.
When `pure` is present, it has the field `status`.
The value is `works`, `partial`, `broken`, or `unknown`.
When `pure` is present, it has the field `evidence`.
`evidence` is a list of evidence objects.
The two fields use the same values as `interop.status` and `interop.evidence`.

### Feature

| Field        | Content                                                                            |
| ------------ | ---------------------------------------------------------------------------------- |
| `id`         | A string.                                                                          |
| `status`     | `works`, `partial`, `broken`, or `unknown`.                                        |
| `failure`    | `compile`, `runtime-error`, `silent`, or `none`.                                   |
| `message`    | A string.                                                                          |
| `evidence`   | A list of evidence objects.                                                        |
| `fixedIn`    | A string or `null`. `null` means that no version has a fix.                        |
| `fixedInVue` | Optional. The first Vue version that fixes the feature, for example `3.6.0-rc.15`. |
| `match.kind` | `directive`, `globalProperty`, `prop`, or `import`.                                |

A feature with `fixedInVue` keeps its `status` for the Vue versions before the fix. Its probes pin a Vue version with the fix, so they expect `works`.

`directive` has the fields `name`, `export`, and `from`.
`name` is a string.
`export` is a string or `null`.
`from` is a string.
The string is the package name.

`globalProperty` has the field `names`.
`names` is a list of strings.

`prop` has the fields `name` and `from`.
`prop` can have the field `components`.
`components` is a list of strings.
This field can be absent.
Each string is a component name.
`prop` can have the field `values`.
`values` is a list of strings.
This field can be absent.
Without `values`, each use of the prop matches.
With `values`, a prop with a static value matches only when the value is in the list, for example `as="template"` for `["template"]`.
A bound prop, for example `:as="tag"`, matches with the level `unknown`, because vaporfit cannot read its value.
An empty list matches bound props only.
`prop` can have the field `default`.
`default` is a string: the value that a component gets when it leaves the prop out.
It needs `components` and `values`.
When `default` is in `values`, a use of a component of `components` without the prop matches too, for example `<MenuItem>` for `"default": "template"`.
When a spread or an attribute that falls through to a root component can give the prop, the use matches with the level `unknown`.

`import` has the fields `names` and `from`.
`names` is a list of strings.
`from` is a string.
`import` can have the field `fewerArgumentsThan`.
`fewerArgumentsThan` is a positive integer.
Without it, each import of a name matches.
With it, only a call of the name with fewer arguments matches, for example `useVModel(props, 'modelValue')` for `3`.
A call with a spread argument, and an import that the file never calls, match with the level `unknown`.
`import` can have the field `withImport`.
`withImport` is a list of names.
With it, the import matches only in a file that also imports one of the names from `from`, for example `useField` in a file that imports `useForm` for `["useForm"]`.
A namespace import of `from` does not count.
`import` can have the field `withOption`.
`withOption` has the fields `argument` and `keys`.
`argument` is a positive integer: the number of an argument, from 1.
`keys` is a list of strings.
With it, only a call with an object literal at that argument and one of the keys in it matches, for example `useField('name', rules, { syncVModel: true })` for `{ "argument": 3, "keys": ["syncVModel"] }`.
A key with the value `false` does not count.
An argument that is not an object literal, and an object literal with a spread or a computed key and none of the keys, match with the level `unknown`.
As with `fewerArgumentsThan`, a call with a spread argument, and an import that the file never calls, match with the level `unknown`.
A match cannot have both `withOption` and `fewerArgumentsThan`.

## Evidence

Each evidence object has the field `level`.
The value of `level` is `declared`, `tested`, `issue`, or `source`.

Each library row needs evidence: an entry with the level `tested`, `issue` or `source` in `interop.evidence`, in `pure.evidence` or in the evidence of a feature, or a maintainer statement in the field `declared`. Each feature needs an entry with one of these levels in its own `evidence`. `works` needs one in its own list.

### tested

| Field         | Content                                                                                                |
| ------------- | ------------------------------------------------------------------------------------------------------ |
| `depth`       | `D0`, `D1`, `D2`, or `D3`.                                                                             |
| `environment` | A string. The string names the place of the test.                                                      |
| `probe`       | A string or `null`. The string is the path of the probe. `null` means that the test has no probe file. |
| `what`        | A string. The string says what the test did, for example `v-tooltip on a button: the tooltip shows`.   |

### issue

| Field   | Content                                |
| ------- | -------------------------------------- |
| `url`   | A string. The string is the issue URL. |
| `state` | `open` or `closed`.                    |

### source

| Field | Content                                 |
| ----- | --------------------------------------- |
| `url` | A string. The string is the source URL. |

### declared

No file uses the level `declared`.
This level has no other field, and it is not evidence for the rules above.
The library field `declared` holds the maintainer statement.

## Depth scale

`D0` means that the behavior is not tested.
`D1` means one mount and one interaction.
`D2` means the D2 matrix below, in a browser.
`D3` means the `D2` tests.
`D3` also means SSR with hydration.
`D3` also means a production build.
The field `environment` names the place of the test.
The place is not part of the depth value.

### The D2 matrix

A D2 probe tests each place where the library meets a Vapor component. The items come in two groups. A library of components takes the group `components`. A library of composables, stores or plugins takes the group `composables`. A library with both kinds of exports takes both groups.

The items cover the Vapor rules in `rules/` that a library can meet: `slot-vnodes` covers `vapor/slot-dry-run`, `user-component` covers `vapor/component-ref-instance`, `directives` covers `vapor/object-directive`, `instance` covers `vapor/get-current-instance`, and `global-properties` covers `vapor/global-property`.

| Group         | Item                | The Vapor component shows the same result as the VDOM component for                                                                                                                                                     |
| ------------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `components`  | `props`             | a prop that the parent changes after the first render.                                                                                                                                                                  |
| `components`  | `events`            | an event that the library component emits, with its payload.                                                                                                                                                            |
| `components`  | `v-model`           | `v-model` in both directions: the component changes the parent value, and the parent value changes the component. With an argument, when the library has one.                                                           |
| `components`  | `attrs`             | a class, a style, a data attribute and a listener on a library component, where the library puts them, and an attribute that changes after the first render.                                                            |
| `components`  | `slots`             | slot content that changes after the first render: the default slot, and named slots and the fallback content of an empty slot when the library has them.                                                                |
| `components`  | `scoped-slots`      | slot props that the library gives, before and after they change.                                                                                                                                                        |
| `components`  | `slot-vnodes`       | a library component that reads the vnodes of a slot: it renders the slot content in place of its own element, for example with `as="template"` or `as-child`, counts the slot children, or checks that a slot is empty. |
| `components`  | `provide-inject`    | a library parent and a library child with a component of the case between them: the child still finds the parent.                                                                                                       |
| `components`  | `teleport`          | content that the library teleports: it renders in the target, outside the case, and goes away when it closes.                                                                                                           |
| `components`  | `transition`        | a transition of the library: the leaving element stays during the transition and goes away after it.                                                                                                                    |
| `components`  | `template-ref`      | a template ref on a library component: the API that the library gives through a ref.                                                                                                                                    |
| `components`  | `user-component`    | a component of the case that the library renders, for example through `as` or `is`, and whose element or ref the library reads, for example to move focus.                                                              |
| `components`  | `directives`        | a directive of the library on an element.                                                                                                                                                                               |
| `components`  | `unmount`           | removing a library component: its nodes, its teleported nodes and its changes to the page go away.                                                                                                                      |
| `composables` | `state`             | state from the library in the template, before and after it changes.                                                                                                                                                    |
| `composables` | `lifecycle`         | hooks that the library registers: they run, and an element of the template is there when the library reads it on mount.                                                                                                 |
| `composables` | `instance`          | a library function that reads the current component instance, for example with `getCurrentInstance()`: what it does with the instance still happens.                                                                    |
| `composables` | `element-ref`       | a template ref that the library takes as its target.                                                                                                                                                                    |
| `composables` | `inject`            | a value that the app or a parent component provides and that the library finds through the component. The case makes the library fail when inject finds nothing.                                                        |
| `composables` | `global-properties` | a property that the library adds to `app.config.globalProperties`, in the template.                                                                                                                                     |
| `composables` | `cleanup`           | listeners, watchers and subscriptions that the library starts: they stop when the component unmounts.                                                                                                                   |

The `probe.mjs` of a D2 probe exports more values:

- `groups`: the groups of the library, for example `['components']`.
- `baseline`: the VDOM result, with one key for each item that the probe tests. The value of an item cannot be empty (`null`, `''`, `[]` or `{}`) and cannot hold `undefined`, because JSON drops it. `repros/check.mjs` and the weekly check fail the probe when the VDOM result is not the baseline, so a probe in which nothing happens on either side cannot pass.
- `broken`: the id of a feature of the row for each item that breaks in the Vapor component. The feature has its own probe that expects `breaks`. The matrix probe leaves the item out, because it must pass.
- `notApplicable`: a reason for each item of the groups that the probe does not test and that does not break. The reason says why the item cannot happen with this library, for example "Pinia has no directives". "Not tested yet" is not a reason, and a reviewer checks each one against the code of the library.

Each library of a group has some items, so these items cannot be in `notApplicable`: `props`, `attrs` and `unmount` for `components`, and `state` and `cleanup` for `composables`.

Each item of the groups is in exactly one of `baseline`, `broken` and `notApplicable`. The data check fails a row with a D2 or D3 probe that leaves out an item, tests no item of a group, puts a required item in `notApplicable`, or names a feature in `broken` that the row does not have or that no probe shows breaking. `repros/check.mjs` and the weekly check also fail a D2 probe when the page logs an error, because an item that throws can still give the same result on both sides. A row with a broken item is `partial`, not `ready`, because its feature breaks.
