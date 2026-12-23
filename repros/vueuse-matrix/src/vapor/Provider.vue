<script setup vapor>
import { provideShared } from '../shared.js'
import Injected from './Injected.vue'

provideShared({ label: 'provided' })
</script>

<template>
  <Injected />
</template>
