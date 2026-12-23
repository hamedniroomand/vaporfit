<script setup vapor>
import { useCurrentElement } from '@vueuse/core'
import { onMounted, ref } from 'vue'

const current = useCurrentElement()
const found = ref('none')

// The template does not read current: useCurrentElement triggers it on each update.
onMounted(() => {
  found.value = current.value?.className ?? 'none'
})
</script>

<template>
  <p class="current">{{ found }}</p>
</template>
