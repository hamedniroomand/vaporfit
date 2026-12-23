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

`import` has the fields `names` and `from`.
`names` is a list of strings.
`from` is a string.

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
`D2` means a feature matrix in a browser.
The matrix has props, events, and `v-model`.
The matrix has slots and scoped slots.
The matrix has provide and inject.
The matrix has teleport and transition.
The matrix has template refs and directives.
`D3` means the `D2` tests.
`D3` also means SSR with hydration.
`D3` also means a production build.
The field `environment` names the place of the test.
The place is not part of the depth value.
