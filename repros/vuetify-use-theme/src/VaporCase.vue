<script setup vapor>
import { useTheme } from 'vuetify'

const theme = useTheme()
</script>

<template>
  <p class="target">{{ theme.global.name.value }}</p>
</template>
