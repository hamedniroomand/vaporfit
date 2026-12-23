---
'vaporfit': patch
---

The CLI reports two parts of vee-validate 4.15.1 that break in a Vapor component with Vue 3.6.0-rc.20: `useField`, `useFieldArray` and the other form composables in the component that calls `useForm` find no form, and `useField` with `syncVModel` or `modelPropName` loses its v-model. `useField` in a child component, and `defineField` or `Field` next to `useForm`, are not reported. vee-validate is `partial` in interop mode: its D2 probe shows the other parts of the matrix working.
