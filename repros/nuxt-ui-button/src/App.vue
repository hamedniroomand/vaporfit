<script setup>
import UApp from '@nuxt/ui/components/App.vue'
import VaporCase from './VaporCase.vue'
import VdomCase from './VdomCase.vue'
</script>

<template>
  <UApp>
    <h2>VDOM component</h2>
    <div id="vdom"><VdomCase /></div>
    <h2>Vapor component</h2>
    <div id="vapor"><VaporCase /></div>
  </UApp>
</template>
