# Contributing

## Add a library

Add one JSON file under `data/libraries/`. The fields are listed in `data/README.md`. Use `__` in the file name where the package name has a `/`. Set `name` to the title of the library README, for example `Reka UI`. Each `tested` entry needs `what`: the case the probe builds and the result it checks.

A maintainer statement needs a link. Put it in `declared`. The table shows that the row is declared, not tested. The statement does not set `works` by itself.

## Add a probe

Add a folder under `repros/`. The folder has `probe.mjs`. That file exports `check` and `expected`. `expected` is `breaks` or `works`.

`breaks` means the Vapor result and the VDOM result are different. `works` means the two results are equal. Each probe keeps a VDOM component that must work.

Point the `tested` evidence `probe` field at the folder, for example `repros/my-library-case`.

`vp run repros` installs each probe, builds it, and opens the build in Chrome. Pass folder names to run only those probes:

```sh
vpx ./repros/check.mjs my-library-case
```

## Change the Vue version

One command changes the Vue version in all the places that must agree:

```sh
vp run bump-vue 3.6.0-rc.16
```

It changes the `@vue/*` pins of the tool, the `vue` pin of each probe, the version line of each probe README, the `vue` line of the sample report in `docs/1.guide/1.verdicts.md`, and the lockfiles. A probe that pins a different Vue version stays the same, and the command lists it.

The command does not change `data/`, `test/fixtures/` or the reports in `docs/4.upstream/`. Those files record the Vue version of a test. After the bump:

1. Run `vp run repros`. A probe that gives a different result needs a person. Do not change `expected` only to make the run pass.
2. Run `vp check` and `vp test`.
3. Change `verified.vue` only in the rows that the probes verified.

## The weekly data check

Each Monday, `.github/workflows/weekly.yml` runs `scripts/weekly.ts`. For each row whose library has a newer version on npm, the script installs the probes of the row with that version and with the Vue version of the tool, and runs them in Chrome. When each probe gives its expected result, the row moves to the new version. The probe folders get the `package.json`, lockfile and README versions that the script tested. The changes go into a pull request named "Weekly data check".

Everything else goes to the issue "The Vapor data is behind" for a person: a probe result that changed, a probe that did not finish, a row with no probe, an issue that closed, and a newer Vue version on npm. A new Vue version goes through `vp run bump-vue`, not through the weekly check.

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

A rule that needs one file is a function `(file: FileContext) => Finding[]` in `src/rules/`. Add the function to the list in `src/rules/file-rules.ts`. A rule that needs more than one file is a function `(link: LinkContext, file: FileAnalysis) => PlacedFinding[]` in `src/link/`. Add it to the list in `src/link/link.ts`. Add the rule data in `data/rules/` and a test that fails without the rule.

## Run the tests

The tests read the installed packages of `test/fixtures/shadcn` and of each probe. Install them before the first run:

```sh
vp -C test/fixtures/shadcn install --frozen-lockfile -- --ignore-workspace
vp run repros
vp test
```

## Evidence for each status

Evidence is a probe in `repros/`, a maintainer statement with a link, or an issue link. Only probes set `interop.status`: `works`, `partial`, and `broken` need probes in the same change. A statement or an issue keeps the row `unknown`. The rules are in "Interop status" in `data/README.md`.

The data check computes the status from the evidence and fails when the file has another value. It also fails when a probe expects the wrong result for its place in the row, or pins another library version than `verified.version` or another Vue version than `verified.vue`. A probe that pins another package of the Vue repository, for example `@vue/server-renderer`, pins the `verified.vue` version of it too:

```sh
vpx scripts/check-data.ts
```

`unknown` may have an empty evidence list.

## Correct a row

Each library page on the docs site ends with "Correct this page", which links to the JSON file of the row, and its "Edit this page on GitHub" link opens that file in the editor. You can also open an issue with the template "Correct the row of my library". The fields are package, version, statement, and link.

A pull request that changes `data/` runs the loader checks and the probes of the libraries in that change. The result is added to the pull request.

## Build the docs site

The site in `docs/` uses [VitePress](https://vitepress.dev). `vp run docs:dev` starts the site on your machine. `vp run docs:build` writes it to `docs/.vitepress/dist`.

Both commands first run `scripts/docs-data.ts`. That script writes the library table and the rule table into `docs/2.libraries.md` and `docs/3.rules.md` from the files in `data/`. Do not edit the tables by hand.

The demo in the README is `docs/public/demo.gif`. To make it again, install [vhs](https://github.com/charmbracelet/vhs) and run `vp run build && vhs docs/demo.tape`.
