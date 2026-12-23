<script setup vapor>
import { getCurrentInstance } from 'vue'

const instance = getCurrentInstance()
const found = instance === null ? 'null' : 'instance'
const uid = instance === null ? 'none' : typeof instance.uid
</script>

<template>
  <p class="result">{{ found }} {{ uid }}</p>
</template>
