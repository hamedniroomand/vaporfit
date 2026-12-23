<script setup vapor>
import { useField } from 'vee-validate'

function required(value) {
  return value ? true : 'required'
}

const { value } = useField('child', required)
</script>

<template>
  <input v-model="value" class="child-input" />
</template>
