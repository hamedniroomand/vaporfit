<script setup vapor>
import { ref } from 'vue'
import { useHead } from '@unhead/vue'

const props = defineProps({ side: { type: String, required: true } })
const content = ref('mounted')

useHead({ meta: [{ name: `probe-${props.side}`, content }] })

function change() {
  content.value = 'changed'
}
</script>

<template>
  <button class="change" type="button" @click="change">Change the meta tag</button>
</template>
