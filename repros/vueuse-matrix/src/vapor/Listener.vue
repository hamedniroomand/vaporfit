<script setup vapor>
import { useEventListener, useIntervalFn } from '@vueuse/core'

const props = defineProps({ side: String, counter: Object })

useEventListener(window, 'vaporfit-ping-' + props.side, () => {
  props.counter.pings += 1
})
useIntervalFn(() => {
  props.counter.ticks += 1
}, 20)
</script>

<template>
  <p class="listener">listening</p>
</template>
