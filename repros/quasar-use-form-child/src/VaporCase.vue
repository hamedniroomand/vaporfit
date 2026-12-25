<script setup vapor>
import { useFormChild } from 'quasar'
import { ref } from 'vue'

const text = ref('')

useFormChild({
  validate: () => text.value !== '',
  resetValidation() {},
  requiresQForm: true,
})
</script>

<template>
  <input v-model="text" class="field" />
</template>
