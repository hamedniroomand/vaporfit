<script setup>
import VaporCase from './vapor/Case.vue'
import VdomCase from './vdom/Case.vue'
</script>

<template>
  <h2>VDOM component</h2>
  <div id="vdom"><VdomCase /></div>
  <h2>Vapor component</h2>
  <div id="vapor"><VaporCase /></div>
</template>
