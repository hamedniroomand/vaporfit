# The design of the docs site

The site is a printer's proof sheet. A proof is the sheet a printer checks before the run: it has crop marks, registration marks, a control strip of the inks and the notes of a proofreader. vaporfit does the same job for a Vue project. It checks the components before you add `vapor`, and it marks what will break.

## Inks

The four process inks have fixed jobs. Do not give an ink a second job.

| Ink     | Token         | Job                                                                           |
| ------- | ------------- | ----------------------------------------------------------------------------- |
| Key     | `--ink-k`     | The text. Crop marks and registration marks print in key.                     |
| Magenta | `--ink-m`     | The mark of the proofreader: links, the open page, a circle, a caret, a note. |
| Cyan    | `--ring`      | The focus ring.                                                               |
| Yellow  | `--highlight` | The highlight of a selection.                                                 |

`--brand` is the magenta for text. It has enough contrast on the background. Use `--ink-m` for lines and marks only.

The verdict colors (`--success`, `--warning` and `--danger`) are for verdicts only.

## Type

- Archivo, a variable font with a width axis, for headings and text. Headings are wide: `font-stretch` 112% to 125%.
- Geist Mono for code, commands, paths and data.

## Marks

- `.vf-crop` draws crop marks at the four corners of a box. Code blocks and tables have them on a wide screen.
- `.vf-reg` is a registration mark. `--vf-reg` is its mask, so it takes `currentcolor`.
- `.vf-rule` is a rule with a registration mark at the start and the four inks at the end.
- `ColorBar.vue` is the control strip of the landing page.

## Motion

- One authored moment: the four plates of the word `vaporfit` come into register when the page opens. The other motion is feedback only.
- Easing: `--vf-ease`. A button that you press scales to 0.97.
- With `prefers-reduced-motion`, nothing moves.

## Scoped CSS

In a scoped `<style>`, write `.dark .x`, not `:global(.dark) .x`. Vue compiles `:global(.dark) .x` to `.dark`, and the rule then applies to the whole page.
