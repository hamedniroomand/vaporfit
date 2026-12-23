<script setup vapor>
import UButton from '@nuxt/ui/components/Button.vue'
import { ref } from 'vue'

const count = ref(0)
</script>

<template>
  <UButton class="add" color="primary" :label="`Count ${count}`" @click="count++" />
</template>
