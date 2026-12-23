<script setup vapor>
import {
  useField,
  useFieldArray,
  useFieldError,
  useFieldValue,
  useForm,
  useFormErrors,
  useFormValues,
  useIsFieldDirty,
  useIsFieldTouched,
  useIsFieldValid,
  useIsFormDirty,
  useIsFormTouched,
  useIsFormValid,
  useIsSubmitting,
  useIsValidating,
  useResetForm,
  useSetFieldError,
  useSetFieldTouched,
  useSetFieldValue,
  useSetFormErrors,
  useSetFormTouched,
  useSetFormValues,
  useSubmitCount,
  useSubmitForm,
  useValidateField,
  useValidateForm,
} from 'vee-validate'
import { computed, reactive } from 'vue'

// The form of this component. Its own functions and state always reach it.
let slow = false
const wait = () => new Promise(resolve => setTimeout(() => resolve(true), 300))
const form = useForm({
  initialValues: { a: 'start', b: 'start', c: 'start', tags: ['x'] },
  validationSchema: {
    a: value => value !== 'changed' || 'a changed',
    slow: () => (slow ? wait() : true),
  },
})

// A field state for c. A submit touches it, and a composable can untouch it.
form.defineField('c')

// Each composable below looks for a form. The form of this component is the only one.
const field = useField('a')
const array = useFieldArray('tags')
const values = useFormValues()
const errors = useFormErrors()
const fieldValue = useFieldValue('a')
const fieldError = useFieldError('a')
const fieldDirty = useIsFieldDirty('a')
const fieldTouched = useIsFieldTouched('a')
const fieldValid = useIsFieldValid('a')
const formDirty = useIsFormDirty()
const formTouched = useIsFormTouched()
const formValid = useIsFormValid()
const submitting = useIsSubmitting()
const validating = useIsValidating()
const submitCount = useSubmitCount()
const setFieldValue = useSetFieldValue('b')
const setFieldError = useSetFieldError('b')
const setFieldTouched = useSetFieldTouched('b')
const setFormValues = useSetFormValues()
const setFormErrors = useSetFormErrors()
const setFormTouched = useSetFormTouched()
const resetForm = useResetForm()
const validateForm = useValidateForm()
const validateField = useValidateField('a')
const results = reactive({ useSubmitForm: 'not called' })
const submitForm = useSubmitForm(() => {
  results.useSubmitForm = 'called'
})

// The composables that read the form.
const read = computed(() => ({
  useField: field.value.value ?? 'none',
  useFieldArray: array.fields.value.length,
  useFormValues: values.value,
  useFormErrors: errors.value,
  useFieldValue: fieldValue.value ?? 'none',
  useFieldError: fieldError.value ?? 'none',
  useIsFieldDirty: fieldDirty.value,
  useIsFieldTouched: fieldTouched.value,
  useIsFieldValid: fieldValid.value,
  useIsFormDirty: formDirty.value,
  useIsFormTouched: formTouched.value,
  useIsFormValid: formValid.value,
}))
function change() {
  form.setFieldValue('a', 'changed')
  form.setFieldTouched('a', true)
}

// The composables that follow a submit.
const busy = computed(() => ({
  useIsSubmitting: submitting.value,
  useIsValidating: validating.value,
  useSubmitCount: submitCount.value,
}))
async function submitSlowly() {
  slow = true
  await form.handleSubmit(() => {})()
  slow = false
}

// The composables that change the form. The state of the form shows each change.
const setters = {
  useSetFieldValue: () => setFieldValue('set'),
  useSetFieldError: () => setFieldError('error'),
  useSetFieldTouched: () => setFieldTouched(true),
  useSetFormValues: () => setFormValues({ b: 'values' }),
  useSetFormErrors: () => setFormErrors({ b: 'errors' }),
  useSetFormTouched: () => setFormTouched({ c: false }),
}
const state = computed(() => ({
  b: form.values.b,
  error: form.errors.value.b ?? 'none',
  touchedB: form.isFieldTouched('b'),
  touchedC: form.isFieldTouched('c'),
}))

// The composables that run the form.
async function run() {
  results.useValidateField = (await validateField()).valid
  results.useValidateForm = (await validateForm()).source
  form.setFieldValue('b', 'changed')
  resetForm()
  results.useResetForm = form.values.b
  await submitForm()
}
</script>

<template>
  <pre class="read">{{ JSON.stringify(read) }}</pre>
  <button class="change" type="button" @click="change">Change</button>
  <pre class="busy">{{ JSON.stringify(busy) }}</pre>
  <button class="slow" type="button" @click="submitSlowly">Submit</button>
  <pre class="state">{{ JSON.stringify(state) }}</pre>
  <button v-for="(set, name) in setters" :key="name" :class="name" type="button" @click="set">
    {{ name }}
  </button>
  <pre class="results">{{ JSON.stringify(results) }}</pre>
  <button class="run" type="button" @click="run">Run</button>
</template>
