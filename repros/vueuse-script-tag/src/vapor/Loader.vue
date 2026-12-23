<script setup vapor>
import { useScriptTag } from '@vueuse/core'

const props = defineProps({ side: String })
const name = 'vaporfit' + props.side
useScriptTag(`data:text/javascript,window.${name}=(window.${name}||0)+1`)
</script>

<template>
  <p class="loader">loader</p>
</template>
