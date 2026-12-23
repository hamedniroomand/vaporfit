<script setup vapor>
import { useVModel } from '@vueuse/core'

const props = defineProps({ modelValue: String })
// No emit: useVModel looks for the emit of the current instance.
const model = useVModel(props)

function change() {
  model.value = 'changed'
}
</script>

<template>
  <button class="change" type="button" @click="change">Change</button>
</template>
