<script setup vapor>
import { useParentElement } from '@vueuse/core'

const parent = useParentElement()
</script>

<template>
  <p class="parent">{{ parent?.className ?? 'none' }}</p>
</template>
