<script setup>
import { ref } from 'vue'
import VaporCase from './VaporCase.vue'
import VdomCase from './VdomCase.vue'

const vdomTyped = ref('none')
const vaporTyped = ref('none')
</script>

<template>
  <h2>VDOM component</h2>
  <div id="vdom">
    <VdomCase placeholder="Name" @input="value => (vdomTyped = value)" />
    <p class="typed">{{ vdomTyped }}</p>
  </div>
  <h2>Vapor component</h2>
  <div id="vapor">
    <VaporCase placeholder="Name" @input="value => (vaporTyped = value)" />
    <p class="typed">{{ vaporTyped }}</p>
  </div>
</template>
