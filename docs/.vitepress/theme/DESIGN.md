# The design of the docs site

vaporfit is the weather service for Vapor mode. The home page is one evening: a town at dusk where each lit house is a library, Plume the cloud who reads the probes, the forecast board at night, and the town asleep before the dawn at the foot of the page. The docs pages are the same world in a quieter form.

## Weather

A label is a kind of weather. Each weather has one color and one icon, and they have no other job.

| Label     | Weather       | Token         | Icon               |
| --------- | ------------- | ------------- | ------------------ |
| `ready`   | clear         | `--wx-clear`  | `--wx-icon-clear`  |
| `partial` | partly cloudy | `--wx-partly` | `--wx-icon-partly` |
| `blocked` | storm         | `--wx-storm`  | `--wx-icon-storm`  |
| `unknown` | fog           | `--wx-fog`    | `--wx-icon-fog`    |

`forecast/types.ts` has the same mapping for the components: `WEATHER` gives the name and `MOOD` gives the mood of Plume. A label that is not one of the four shows as fog.

## Colors

- The night: `#0c0b26`, `#100d29` and `#161338`. The home page is the night in both themes. `pageClass: vf-home` gives it the dark tokens.
- The lantern, `--vf-lantern`, is the one warm color: the main button, the active item, the light of Plume. `--vf-glow` is its softer light for text on the night.
- `--vf-dusk` is the evening sky: the reading progress line and the band under a docs page header.
- The light theme of the docs pages uses `#fbf9ff` with `#1e1840` text, and `--brand` (`#9a5b00`) for links.

## Type

- Fraunces for headings, with `SOFT` 100 and `WONK` 0.
- Geist for text.
- Geist Mono for code, commands, paths, labels and data.

## Plume

`forecast/Plume.vue` is the character. Its moods are `idle`, `perk`, `check`, `storm`, `partly`, `clear`, `fog`, `sleep` and `yawn`. Plume shows a fact of the page: the weather of a filter, fog when nothing matches, a storm when the Vapor button does nothing. Plume does not decorate an empty space. Outside the "Meet Plume" sheet, use one Plume for each screen.

## Motion

- Only `transform` and `opacity` move. A filter never animates.
- A loop runs only while its part is on screen and the tab is shown.
- Easing: `--vf-ease`. A button that you press scales to 0.97.
- With `prefers-reduced-motion`, nothing moves.

## Pictures

The scenes are SVG and CSS from fixed seeds in `forecast/scene.ts`, so the server and the browser draw the same picture. A random value is made only after the page mounts.

## Scoped CSS

In a scoped `<style>`, write `.dark .x`, not `:global(.dark) .x`. Vue compiles `:global(.dark) .x` to `.dark`, and the rule then applies to the whole page.

A custom property takes its value where it is declared. So `.vf-home` declares the `--vp-c-*` colors again, and it sets `color` itself.
