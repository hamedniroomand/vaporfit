<script setup>
import { QForm } from 'quasar'
import { ref } from 'vue'
import VaporCase from './VaporCase.vue'
import VdomCase from './VdomCase.vue'

const vdomResult = ref('none')
const vaporResult = ref('none')
</script>

<template>
  <h2>VDOM component</h2>
  <div id="vdom">
    <QForm @submit="vdomResult = 'submit'" @validation-error="vdomResult = 'validation-error'">
      <VdomCase />
      <button class="submit" type="submit">Submit</button>
    </QForm>
    <p class="result">{{ vdomResult }}</p>
  </div>
  <h2>Vapor component</h2>
  <div id="vapor">
    <QForm @submit="vaporResult = 'submit'" @validation-error="vaporResult = 'validation-error'">
      <VaporCase />
      <button class="submit" type="submit">Submit</button>
    </QForm>
    <p class="result">{{ vaporResult }}</p>
  </div>
</template>
