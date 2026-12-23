<script setup vapor>
import { useQuery } from '@tanstack/vue-query'

const props = defineProps({ side: { type: String, required: true } })

// The client that inject finds holds the marker. useQuery throws when inject finds no client.
const { data } = useQuery({
  queryKey: [props.side, 'marker'],
  queryFn: () => Promise.resolve('fetched'),
  staleTime: Infinity,
})
</script>

<template>
  <p class="marker">{{ data ?? 'none' }}</p>
</template>
