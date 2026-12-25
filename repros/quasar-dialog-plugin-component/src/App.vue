<script setup>
import { Dialog } from 'quasar'
import { ref } from 'vue'
import VaporCase from './VaporCase.vue'
import VdomCase from './VdomCase.vue'

const vdomResult = ref('none')
const vaporResult = ref('none')

function openVdom() {
  Dialog.create({ component: VdomCase }).onOk(value => (vdomResult.value = value))
}

function openVapor() {
  Dialog.create({ component: VaporCase }).onOk(value => (vaporResult.value = value))
}
</script>

<template>
  <h2>VDOM component</h2>
  <div id="vdom">
    <button class="open" @click="openVdom">Open</button>
    <p class="result">{{ vdomResult }}</p>
  </div>
  <h2>Vapor component</h2>
  <div id="vapor">
    <button class="open" @click="openVapor">Open</button>
    <p class="result">{{ vaporResult }}</p>
  </div>
</template>
