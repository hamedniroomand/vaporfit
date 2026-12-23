<script setup vapor>
import { setups } from './counts.js'

const props = defineProps({ side: String })
setups[props.side]++
</script>

<template>
  <span class="child">child</span>
</template>
