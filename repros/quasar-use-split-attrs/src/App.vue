<script setup>
import { ref } from 'vue'
import VaporCase from './VaporCase.vue'
import VdomCase from './VdomCase.vue'

const vdomClicks = ref(0)
const vaporClicks = ref(0)
</script>

<template>
  <h2>VDOM component</h2>
  <div id="vdom">
    <VdomCase title="Save the form" @click="vdomClicks += 1" />
    <p class="clicks">{{ vdomClicks }}</p>
  </div>
  <h2>Vapor component</h2>
  <div id="vapor">
    <VaporCase title="Save the form" @click="vaporClicks += 1" />
    <p class="clicks">{{ vaporClicks }}</p>
  </div>
</template>
