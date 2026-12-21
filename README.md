# vaporfit

**Find what Vapor mode breaks in your app, before you add `vapor`.**

<p>
  <a href="https://www.npmjs.com/package/vaporfit"><img src="https://img.shields.io/npm/v/vaporfit?color=f5a623" alt="npm version"></a>
  <a href="https://www.npmjs.com/package/vaporfit"><img src="https://img.shields.io/npm/dm/vaporfit?color=f5a623" alt="npm downloads"></a>
  <a href="https://github.com/hamedniroomand/vaporfit/actions/workflows/ci.yml"><img src="https://github.com/hamedniroomand/vaporfit/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/hamedniroomand/vaporfit/blob/main/LICENSE"><img src="https://img.shields.io/github/license/hamedniroomand/vaporfit?color=f5a623" alt="MIT license"></a>
</p>

```sh
npx vaporfit
```

<p align="center">
  <img src="https://raw.githubusercontent.com/hamedniroomand/vaporfit/main/docs/public/demo.gif" width="640" alt="vaporfit on a project that uses Reka UI: the report shows each finding with the file, the line, the rule and the chain of components. Then vaporfit fix lists the components that are ready.">
</p>

**[Which Vue libraries work in Vapor mode? See the compatibility table.](https://vaporfit.kitdev.space/libraries/)**

## What it does

vaporfit reads your Vue project and gives each component an interop verdict and a pure verdict: `ready`, `blocked`, or `unknown`. A finding shows the file, the line, the rule, and the chain from your component to the cause. When the data does not prove a problem, the verdict is `unknown`, not `ready`. "ready" means that vaporfit found no known problem. It does not test behavior.

The library data comes from probes in [`repros/`](repros) that compare a Vapor component with a VDOM component in Chrome, from maintainer statements, and from issue links.

## Docs

The docs are at <https://vaporfit.kitdev.space>.

- [Why vaporfit](https://vaporfit.kitdev.space/guide/why): Vapor mode, the failures that give no error, and what vaporfit does.
- [Get started](https://vaporfit.kitdev.space/guide/): the commands, the options, `vaporfit fix`, and the exit codes.
- [Verdicts and findings](https://vaporfit.kitdev.space/guide/verdicts): the two verdicts, how to read a finding, and a full report.
- [Library table](https://vaporfit.kitdev.space/libraries/): the label of each Vue library, with a page of tests and evidence for each one.
- [Badges](https://vaporfit.kitdev.space/badges/): a badge with the label of a library, for its README.
- [Rules](https://vaporfit.kitdev.space/rules): each rule for Vue, with the failure type and links to the Vue source code.
- [Limitations](https://vaporfit.kitdev.space/guide/limitations): each limit of the tool.

## Contributing

To correct a library row or add one, change its file in `data/libraries` and put the evidence in the same change. [CONTRIBUTING.md](CONTRIBUTING.md) has the steps.

## License

[MIT](LICENSE)
