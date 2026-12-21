<script setup>
import { setups } from './counts.js'
import VaporParent from './VaporParent.vue'
import VdomParent from './VdomParent.vue'
</script>

<template>
  <h2>VDOM component</h2>
  <div id="vdom">
    <VdomParent />
    <p class="setups">{{ setups.vdom }}</p>
  </div>
  <h2>Vapor component</h2>
  <div id="vapor">
    <VaporParent />
    <p class="setups">{{ setups.vapor }}</p>
  </div>
</template>
