---
'vaporfit': patch
---

The CLI reports three composables of Vuetify 4.4.1 that throw in a Vapor component with Vue 3.6.0-rc.21: `useDisplay` without a name, `useTheme` and `useDefaults`. Before, a component that uses one of them was `ready`. `useDisplay` with a name as its second argument works and is not reported. Vuetify is `partial` in interop mode: a new probe shows `useLocale`, `useRtl`, `useDate` and `useHotkey` working.
