---
'vaporfit': minor
---

A prop match in the data can name the `default` that a component gets when it leaves the prop out, so a use without the prop matches too. `@headlessui/vue/menu-item` uses it: the CLI reports a `MenuItem` without `as` or with `as="template"`, and no longer reports `<MenuItem as="a">`, which the D2 probe shows working.
