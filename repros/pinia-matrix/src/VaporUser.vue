<script setup vapor>
import { storeToRefs } from 'pinia'
import { useSideStore } from './store.js'

const props = defineProps({ side: String, log: Object })
const store = useSideStore(props.side)
const { n, double } = storeToRefs(store)

// Both subscriptions belong to this component. They stop when it unmounts.
store.$subscribe(() => {
  props.log.mutations += 1
})
store.$onAction(() => {
  props.log.actions += 1
})

function inc() {
  store.inc()
}
</script>

<template>
  <p class="state">{{ n }} {{ double }}</p>
  <button class="inc" type="button" @click="inc">Inc</button>
</template>
