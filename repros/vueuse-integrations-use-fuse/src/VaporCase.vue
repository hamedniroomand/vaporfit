<script setup vapor>
import { useFuse } from '@vueuse/integrations/useFuse'
import { ref } from 'vue'

const query = ref('')
const fruits = ['apple', 'apricot', 'banana', 'cherry', 'grape']
const { results } = useFuse(query, fruits)
</script>

<template>
  <input v-model="query" class="query" />
  <ul>
    <li v-for="result in results" :key="result.refIndex" class="result">{{ result.item }}</li>
  </ul>
</template>
