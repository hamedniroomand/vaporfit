<script setup vapor>
import { useField } from 'vee-validate'

function required(value) {
  return value ? true : 'required'
}

// useField validates in its own onMounted hook.
const { errorMessage } = useField('mounted', required, { validateOnMount: true })
</script>

<template>
  <p class="mounted-field">{{ errorMessage ?? 'none' }}</p>
</template>
