<script setup>
import { useMounted } from '@vueuse/core'

const mounted = useMounted()
</script>

<template>
  <p class="mounted">{{ mounted }}</p>
</template>
