<script setup vapor>
import { useQuery } from '@tanstack/vue-query'

const props = defineProps({ side: { type: String, required: true } })
const { data } = useQuery({
  queryKey: [props.side, 'watched'],
  queryFn: () => Promise.resolve('watched'),
})
</script>

<template>
  <p class="watched">{{ data ?? 'loading' }}</p>
</template>
