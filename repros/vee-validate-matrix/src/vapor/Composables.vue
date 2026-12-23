<script setup vapor>
import { Field, useForm } from 'vee-validate'
import { ref } from 'vue'
import Child from './Child.vue'

function required(value) {
  return value ? true : 'required'
}

// state: useForm and defineField in this component.
const { values, meta, defineField, handleSubmit } = useForm({ initialValues: { name: 'start' } })
const [name] = defineField('name')

// inject: useField in a child, and Field in this component, find the form of this component.
const result = ref('none')
const submit = handleSubmit(
  data => {
    result.value = 'submit ' + JSON.stringify(data)
  },
  ({ errors }) => {
    result.value = 'invalid ' + JSON.stringify(errors)
  },
)

// cleanup: the child goes away.
const childShown = ref(true)
</script>

<template>
  <section class="state">
    <input v-model="name" class="state-input" />
    <p class="state-values">{{ JSON.stringify(values) }} {{ meta.dirty }}</p>
  </section>

  <section class="inject">
    <Child v-if="childShown" />
    <Field class="field-input" name="field" :rules="required" />
    <button class="inject-submit" type="button" @click="submit">Submit</button>
    <p class="inject-result">{{ result }}</p>
    <button class="cleanup-remove" type="button" @click="childShown = false">Remove</button>
  </section>
</template>
