<script setup vapor>
import { useDisplay } from 'vuetify'

const { mobile } = useDisplay()
</script>

<template>
  <p class="target">{{ mobile }}</p>
</template>
