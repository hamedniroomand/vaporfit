# Contributing

## Add or correct a library

The [compatibility table](https://vaporfit.kitdev.space/libraries/) has one row for each library. A row is one JSON file in `data/libraries/`. The library page, the badge and the findings of the CLI come from that file. Each claim in a row needs evidence in this repository, so a change to a row and its evidence go in the same pull request.

You can also ask for a row: open a [library request](https://github.com/hamedniroomand/vaporfit/issues/new?template=library-request.yml) with the package name, the version and what you observed. A maintainer with a statement about their library can use [Correct the row of my library](https://github.com/hamedniroomand/vaporfit/issues/new?template=correct-library.yml).

### Steps

1. **Find the file.** Each library page ends with "Correct this page", which links to the file of the row. A new library gets a new file. Its name is the package name without `@`, with `__` for the `/`: `@headlessui/vue` is `data/libraries/headlessui__vue.json`.
2. **Write a probe** in `repros/`, as "Write a probe" below says. Only a probe changes the status of a row.
3. **Run the probe** in Chrome:

   ```sh
   vpx ./repros/check.mjs my-library-case
   ```

4. **Write the row.** `verified.version` and `verified.vue` are the versions that the probes pin, and `verified.date` is the date of the run. "The row" below has an example.
5. **Run the data check.** It computes `interop.status` from the evidence, and it prints each problem of each file:

   ```sh
   vpx scripts/check-data.ts
   ```

6. **Run the tests**, as "Run the tests" below says, and add a changeset with `vp run changeset`. The data is part of the npm package.
7. **Open a pull request.** The workflow `Data` runs the data check and the probes of the changed rows, and adds the result to the pull request.

### The row

This row has one probe, which passes. To start a new row, copy a file in `data/libraries/` and change it.

```json
{
  "schemaVersion": 0,
  "package": "@headlessui/vue",
  "name": "@headlessui/vue",
  "repository": "https://github.com/tailwindlabs/headlessui",
  "verified": {
    "version": "1.7.23",
    "vue": "3.6.0-rc.21",
    "date": "2026-12-25"
  },
  "declared": null,
  "interop": {
    "status": "unknown",
    "evidence": [
      {
        "level": "tested",
        "depth": "D1",
        "environment": "vite build, Chrome 159",
        "probe": "repros/headlessui-vue-disclosure",
        "what": "Disclosure: a click on DisclosureButton opens DisclosurePanel"
      }
    ]
  },
  "features": []
}
```

| Field              | Content                                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `package`          | The npm package name.                                                                                                    |
| `name`             | The title of the library README.                                                                                         |
| `repository`       | The https URL of the repository.                                                                                         |
| `verified`         | The exact library version and Vue version that the probes pin, and the date of the run as `YYYY-MM-DD`.                  |
| `declared`         | `null`, or the maintainer statement: `scope`, `since`, `url` and `quote`.                                                |
| `interop.status`   | The status that the data check computes.                                                                                 |
| `interop.evidence` | The evidence for the library in a Vapor component.                                                                       |
| `features`         | The parts of the library that break. Each feature has its own evidence. `data/libraries/vue-router.json` has an example. |
| `notes`            | Optional text for the library page.                                                                                      |

`data/README.md` lists each field and the rules for the status. The row above is `unknown`, although its probe passes: a row with `D1` probes only is `unknown`, and `ready` needs a probe of depth `D2` or `D3`.

The data check fails on a field that `data/README.md` does not list, on a version that is not exact, on a date that is not `YYYY-MM-DD`, on a link that is not https, and on a file name that does not match the package.

### What counts as evidence

| Evidence                                      | Where it goes                                                    | Sets the status |
| --------------------------------------------- | ---------------------------------------------------------------- | --------------- |
| A probe in `repros/` that runs in Chrome      | A `tested` entry with `depth`, `environment`, `probe` and `what` | Yes             |
| A maintainer statement with a link            | The field `declared`                                             | No              |
| A link to an issue                            | An `issue` entry with `url` and `state`                          | No              |
| A link to the source line that causes a break | A `source` entry with `url`                                      | No              |

Each row needs at least one of these, and each feature needs its own. The data check fails on a row or a feature without evidence.

These are not evidence: what you know about a library without a probe, a test that is not in this repository, a statement that is not from a maintainer, and the Vue range in `peerDependencies`.

A statement, an issue or a source link keeps the row `unknown`. `works`, `partial` and `broken` need probes in the same pull request. The rules are in "Interop status" in `data/README.md`.

### Write a probe

A probe is a folder in `repros/`, for example `repros/my-library-case`. Copy a probe that is close to your case, for example `repros/headlessui-vue-disclosure`.

- `package.json` pins exact versions of `vue`, the library, `@vitejs/plugin-vue` and `vite`. A package of the Vue repository, for example `@vue/server-renderer`, has the version of `vue`.
- `src/VdomCase.vue` and `src/VaporCase.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`. `src/App.vue` renders the two components in `#vdom` and `#vapor`, and the app uses `vaporInteropPlugin`.
- `probe.mjs` exports `check(page, side)`, which returns the result of one side, and `expected`. `works` means that the two results are equal. `breaks` means that they are different. The VDOM component must work.
- `README.md` has the sections Steps, Expected, Actual and Versions. `vp run bump-vue` and the weekly data check change the Versions list.
- A probe of a framework that builds the app itself, for example `repros/nuxt-interop`, has the framework files in place of `index.html`, `vite.config.js` and `src/`. Its `build` script writes the page to `dist/` with relative asset URLs, because `vpx ./repros/check.mjs` and the weekly data check open the page from different paths. When the framework depends on a Vue range without the pinned Vue version, `overrides` in `pnpm-workspace.yaml` sets `vue: $vue`, so the framework uses the `vue` pin of `package.json`.
- `pnpm-workspace.yaml` lists each dependency with an install script under `allowBuilds`: `true` runs the script, `false` skips it. It lists a package version published in the last 24 hours under `minimumReleaseAgeExclude`. CI installs the probes with pnpm 11, which fails without these entries. A local pnpm 10 only warns.

A probe in `interop.evidence` expects `works`. A probe of a feature that breaks expects `breaks`. The data check fails when a probe expects the other result, or pins another version than `verified.version` or `verified.vue`.

`vp run repros` installs each probe, builds it, and opens the build in Chrome. `vpx ./repros/check.mjs` with folder names runs only those probes.

### Write a D2 probe

A row is `ready` only with a probe of depth `D2`: one probe that tests each item of the D2 matrix in `data/README.md`. Copy `repros/headlessui-vue-matrix` for a library of components, or `repros/pinia-matrix` for a library of composables or stores.

- The case uses the parts of the library that a user uses most, and each item uses a real part of the library: a real event, a real slot, a real directive.
- Look for the places where the library can meet a Vapor rule: a call of `getCurrentInstance()`, a global property, a component that clones or counts the vnodes of a slot, a prop such as `as` that takes a component. Each one is an item to test, not an item that does not apply.
- Make each item able to fail. For example, `repros/pinia-matrix` makes another pinia active, so its store comes from the pinia of the app only when Pinia finds that pinia through `inject()` in the component.
- `check` returns one key for each item that it tests, with the item name as the key, for example `props` or `cleanup`.
- `probe.mjs` exports `groups`, `baseline` with the VDOM result, `broken` for the items that break, and `notApplicable` with a reason for each item that cannot happen with this library.
- Run the probe once, check that the VDOM result shows each behavior, and copy it into `baseline`. The probe fails when the page logs an error, so an item that throws cannot pass.
- When an item breaks in the Vapor component, add a feature with its own probe that expects `breaks`, and put the item in `broken` with the id of the feature.

## Change the Vue version

One command changes the Vue version in all the places that must agree:

```sh
vp run bump-vue 3.6.0-rc.16
```

It changes the `@vue/*` pins of the tool, the `vue` pin of each probe, the version line of each probe README, the `vue` line of the sample report in `docs/1.guide/1.verdicts.md`, and the lockfiles. A probe that pins a different Vue version stays the same, and the command lists it.

The command does not change `data/`, `test/fixtures/` or the reports in `docs/4.upstream/`. Those files record the Vue version of a test. After the bump:

1. Run `vp run repros`. A probe that gives a different result needs a person. Do not change `expected` only to make the run pass.
2. Run `vp check` and `vp test`.
3. Change `verified.vue` only in the rows and the rules that the probes verified. `test/analyze/oracle.test.ts` lists the probe of each rule. A rule with no probe, for example `vapor/options-api`, needs a check of its sources at the new version.

## The weekly data check

Each Monday, `.github/workflows/weekly.yml` runs `scripts/weekly.ts`. For each row whose library has a newer version on npm, the script installs the probes of the row with that version and with the Vue version of the tool, and runs them in Chrome. When each probe gives its expected result, the row moves to the new version. The probe folders get the `package.json`, lockfile and README versions that the script tested. The changes go into a pull request named "chore(data): weekly data check" with the date. The pull request has a changeset that names each row that moved, because `data/` is part of the npm package.

Everything else goes to the issue "The Vapor data is behind" for a person: a probe result that changed, a probe that did not finish, a row with no probe, an issue that closed, and a newer Vue version on npm. A new Vue version goes through `vp run bump-vue`, not through the weekly check.

The workflow opens this pull request with the Actions secret `RELEASE_PR_TOKEN`, the token that `.github/workflows/changesets.yml` uses for the release pull request. The token is a fine-grained token for this repository, with read and write access to contents and pull requests. GitHub starts no workflows for a pull request that the default `github.token` opens, so without the secret the required checks do not run on these two pull requests. Then close and reopen the pull request to start them.

## Work on the report page

The page of `vaporfit ui` and `vaporfit report` is a Vue app in `ui/`. The CLI serves the build in `dist/ui`. Use two terminals.

Terminal 1 builds the page:

```sh
vp run build
vp run ui:watch
```

`vp run build` builds the CLI and the page one time. `ui:watch` builds the page again when you save a file in `ui/`. It only builds: it does not serve the page, so it prints no address.

Terminal 2 serves the page:

```sh
node dist/cli/main.mjs ui --root test/fixtures/shadcn
```

This command prints the address, for example `The report is at http://localhost:9999.`, and opens it in the browser. After a save in `ui/`, reload the browser. The report data comes from the project in `--root`, and the page reads it again when a file of that project changes. A change in `src/` needs `vp run build` and a new start of the `ui` command.

`test/ui/static-report.test.ts` opens the page in Chrome. `test/ui/view.test.ts` tests the helpers in `ui/src/view.ts`.

## Source layout

Each folder in `src/` has one job. A folder imports only from the folders above it in this table. `test/layout.test.ts` checks this rule. The files in `src/` itself are the public entry and small shared helpers.

| Folder      | Job                                                                             |
| ----------- | ------------------------------------------------------------------------------- |
| `data/`     | Load and check the JSON files in `data/`                                        |
| `report/`   | The report types, the verdict and the summary                                   |
| `compiler/` | Load the Vue compiler of the project, or the compiler of the tool               |
| `syntax/`   | Read a script and a template into facts                                         |
| `project/`  | Read the project: manifest, Vue files, registries, plugin, coverage             |
| `rules/`    | The rules that need one file. `file-rules.ts` has the list                      |
| `link/`     | The rules that need more than one file, and the pure tier                       |
| `analyze/`  | Run the steps and build the report                                              |
| `format/`   | Print a report as text or JSON                                                  |
| `fix/`      | The codemods of `vaporfit fix`                                                  |
| `devframe/` | The UI, the static report and the MCP server. Only this folder imports Devframe |
| `cli/`      | The commands                                                                    |
| `site/`     | The rows of the tables on the docs site                                         |
| `upkeep/`   | The data checks and the weekly update                                           |

Import a file in the same folder with `./name.ts`. Import a file in a different folder with `#folder/name.ts`. A test imports a test helper with `#test/name.ts`.

A function has no more than four parameters. Put values that go together in one object, as `Project`, `FileContext` and `LinkContext` do.

### Add a rule

A rule that needs one file is a function `(file: FileContext) => Finding[]` in `src/rules/`. Add the function to the list in `src/rules/file-rules.ts`. A rule that needs more than one file is a function `(link: LinkContext, file: FileAnalysis) => PlacedFinding[]` in `src/link/`. Add it to the list in `src/link/link.ts`. Add the rule data in `data/rules/` and a test that fails without the rule. When the failure shows in a browser, add a probe in `repros/` and add it to the list in `test/analyze/oracle.test.ts`.

## Run the tests

The tests read the installed packages of `test/fixtures/shadcn` and of each probe. Install them before the first run:

```sh
vp -C test/fixtures/shadcn install --frozen-lockfile -- --ignore-workspace
vp run repros
vp test
```

## Build the docs site

The site in `docs/` uses [VitePress](https://vitepress.dev). `vp run docs:dev` starts the site on your machine. `vp run docs:build` writes it to `docs/.vitepress/dist`.

Both commands first run `scripts/docs-data.ts`. From the files in `data/`, that script writes a page for each library in `docs/libraries/`, a badge for each library in `docs/public/badges/`, the library table in `docs/.vitepress/data/`, and the rule table in `docs/3.rules.md`. Do not edit these files by hand: change the data file.

The demo in the README is `docs/public/demo.gif`. To make it again, install [vhs](https://github.com/charmbracelet/vhs) and run `vp run build && vhs docs/demo.tape`.
