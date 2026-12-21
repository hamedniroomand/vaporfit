<script setup vapor>
import { Toaster, toast } from 'vue-sonner'
import 'vue-sonner/style.css'

const props = defineProps({ side: String })
</script>

<template>
  <Toaster :id="props.side" :class="`toaster-${props.side}`" />
  <button class="show" type="button" @click="toast(`Saved ${props.side}`, { toasterId: props.side })">
    Show
  </button>
</template>
