<script setup vapor>
import { ref } from 'vue'
import Loader from './Loader.vue'

defineProps({ side: String })
const shown = ref(true)

function remove() {
  shown.value = false
}
</script>

<template>
  <Loader v-if="shown" :side="side" />
  <button class="remove" type="button" @click="remove">Remove</button>
</template>
