<script setup vapor>
import { ref } from 'vue'

const mounted = ref('no')
</script>

<template>
  <p class="target" @vue:mounted="mounted = 'yes'">The paragraph is mounted.</p>
  <p class="result">{{ mounted }}</p>
</template>
