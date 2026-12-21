<script setup>
import { onMounted, ref } from 'vue'
import VaporCase from './VaporCase.vue'
import VdomCase from './VdomCase.vue'

const vdomRef = ref(null)
const vaporRef = ref(null)
const vdomResult = ref('')
const vaporResult = ref('')

onMounted(() => {
  vdomResult.value = [
    vdomRef.value.$el?.nodeName ?? 'none',
    vdomRef.value.$props?.label ?? 'none',
    typeof vdomRef.value.$attrs,
    typeof vdomRef.value.$slots,
    typeof vdomRef.value.$refs,
  ].join(' ')
  vaporResult.value = [
    vaporRef.value.$el?.nodeName ?? 'none',
    vaporRef.value.$props?.label ?? 'none',
    typeof vaporRef.value.$attrs,
    typeof vaporRef.value.$slots,
    typeof vaporRef.value.$refs,
  ].join(' ')
})
</script>

<template>
  <h2>VDOM component</h2>
  <div id="vdom">
    <VdomCase ref="vdomRef" label="text" />
    <p class="result">{{ vdomResult }}</p>
  </div>
  <h2>Vapor component</h2>
  <div id="vapor">
    <VaporCase ref="vaporRef" label="text" />
    <p class="result">{{ vaporResult }}</p>
  </div>
</template>
