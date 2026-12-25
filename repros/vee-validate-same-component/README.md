# vee-validate: the form composables next to useForm in a Vapor component

`src/vdom/Case.vue` and `src/vapor/Case.vue` have the same content. The only difference is the `vapor` attribute on `<script setup>`.
The app uses `createApp()` with `vaporInteropPlugin`.

One component calls `useForm()` and each of the 25 composables that look for a form: `useField`, `useFieldArray`, `useFieldError`, `useFieldValue`, `useFormErrors`, `useFormValues`, `useIsFieldDirty`, `useIsFieldTouched`, `useIsFieldValid`, `useIsFormDirty`, `useIsFormTouched`, `useIsFormValid`, `useIsSubmitting`, `useIsValidating`, `useResetForm`, `useSetFieldError`, `useSetFieldTouched`, `useSetFieldValue`, `useSetFormErrors`, `useSetFormTouched`, `useSetFormValues`, `useSubmitCount`, `useSubmitForm`, `useValidateField` and `useValidateForm`.
The form of the component is the only form on the page. The component changes the form with the functions that `useForm` returns, which always reach it.

## Steps

```sh
pnpm install
pnpm build
pnpm preview
```

Open the page. In each case, click Change, Submit, each `useSet...` button, and Run.

## Expected

Each composable finds the form of the component:

- The composables that read the form show its values, errors and flags, before and after Change.
- `useIsSubmitting` and `useIsValidating` are `true` during a slow submit, and `useSubmitCount` counts it.
- Each `useSet...` composable changes the form.
- `useValidateField` and `useValidateForm` validate the form. `useResetForm` resets it. `useSubmitForm` calls its callback.

## Actual

The VDOM component shows the expected result.

In the Vapor component, each composable finds no form:

- The readers show empty values and `false`.
- The submit flags stay `false`, and the count stays 0.
- The `useSet...` composables change nothing.
- `useValidateForm` gives the source `none`.
- `useValidateField` gives `valid: true` for an invalid field.
- `useResetForm` resets nothing.
- `useSubmitForm` never calls its callback.

`useField('a')` is not part of the form, so the form skips its value and its rules.

The cause is in `dist/vee-validate.mjs`:

- The composables look for the form with `injectWithSelf`. It reads `getCurrentInstance().provides` to find a form that the same component provides, and falls back to `inject`.
- In a Vapor component, `getCurrentInstance()` returns `null` during setup.
- `inject` finds only the forms of the parent components.

## Versions

- `vue` 3.6.0-rc.21
- `vee-validate` 4.15.1
- `@vitejs/plugin-vue` 6.0.10
- `vite` 8.3.7
