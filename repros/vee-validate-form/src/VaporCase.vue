<script setup vapor>
import { ErrorMessage, Field, Form } from 'vee-validate'

function required(value) {
  return value ? true : 'The email is required.'
}
</script>

<template>
  <Form>
    <Field class="email" name="email" :rules="required" />
    <ErrorMessage class="error" name="email" />
    <button class="submit" type="submit">Submit</button>
  </Form>
</template>
