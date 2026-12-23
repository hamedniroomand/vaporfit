<script setup vapor>
import { useDefaults } from 'vuetify'

const own = defineProps({ label: { type: String, default: 'none' } })
const props = useDefaults(own, 'DemoLabel')
</script>

<template>
  <p class="target">{{ props.label }}</p>
</template>
