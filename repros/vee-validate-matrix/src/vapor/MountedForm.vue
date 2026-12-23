<script setup vapor>
import { Field, useForm } from 'vee-validate'

function required(value) {
  return value ? true : 'required'
}

// useForm validates in its own onMounted hook.
const { errors } = useForm({ validateOnMount: true })
</script>

<template>
  <Field name="early" :rules="required" />
  <p class="mounted-form">{{ JSON.stringify(errors) }}</p>
</template>
