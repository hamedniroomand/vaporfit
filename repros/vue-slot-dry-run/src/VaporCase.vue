<script setup vapor>
import { useSlots } from 'vue'

const slots = useSlots()
const hasContent = slots.default !== undefined && slots.default() !== null
</script>

<template>
  <div v-if="hasContent" class="box"><slot /></div>
</template>
