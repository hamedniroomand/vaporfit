<script setup vapor>
import { injectLocal, provideLocal } from '@vueuse/core'

provideLocal('vaporfit-local', 'local')
const value = injectLocal('vaporfit-local')
</script>

<template>
  <p class="local">{{ value }}</p>
</template>
