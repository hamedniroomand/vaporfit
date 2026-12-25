<script setup>
import { ref } from 'vue'
import VaporCase from './VaporCase.vue'
import VdomCase from './VdomCase.vue'

const vdomOpen = ref('none')
const vaporOpen = ref('none')
</script>

<template>
  <h2>VDOM component</h2>
  <div id="vdom">
    <VdomCase default-open @update:open="open => (vdomOpen = String(open))" />
    <p class="emitted">{{ vdomOpen }}</p>
  </div>
  <h2>Vapor component</h2>
  <div id="vapor">
    <VaporCase default-open @update:open="open => (vaporOpen = String(open))" />
    <p class="emitted">{{ vaporOpen }}</p>
  </div>
</template>
