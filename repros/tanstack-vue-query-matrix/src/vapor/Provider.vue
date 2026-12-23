<script setup vapor>
import { QueryClient, VUE_QUERY_CLIENT } from '@tanstack/vue-query'
import { provide } from 'vue'
import Marker from './Marker.vue'

const props = defineProps({ side: { type: String, required: true } })

// A parent component gives its own client to the components under it.
const client = new QueryClient()
client.setQueryData([props.side, 'marker'], 'parent')
provide(VUE_QUERY_CLIENT, client)
</script>

<template>
  <div class="parent-client"><Marker :side="side" /></div>
</template>
