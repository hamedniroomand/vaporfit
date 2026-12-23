<script setup vapor>
import { ref } from 'vue'
import Field from './Field.vue'

const value = ref('start')
</script>

<template>
  <Field v-model="value" />
  <p class="value">{{ value }}</p>
</template>
