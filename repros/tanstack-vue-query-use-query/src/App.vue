<script setup>
import VaporCase from './VaporCase.vue'
import VdomCase from './VdomCase.vue'
</script>

<template>
  <h2>VDOM component</h2>
  <div id="vdom"><VdomCase side="vdom" /></div>
  <h2>Vapor component</h2>
  <div id="vapor"><VaporCase side="vapor" /></div>
</template>
