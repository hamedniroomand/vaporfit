<script setup vapor>
import { useShared } from '../shared.js'

const shared = useShared()
</script>

<template>
  <p class="injected">{{ shared?.label ?? 'none' }}</p>
</template>
