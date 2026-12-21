<script setup vapor>
import { ref } from 'vue'

const clicks = ref(0)
</script>

<template>
  <button class="btn" @click="clicks += 1">Click</button>
  <p class="clicks">{{ clicks }}</p>
</template>
