<script setup vapor>
import { useQuery } from '@tanstack/vue-query'
import { ref } from 'vue'

const props = defineProps({ side: { type: String, required: true } })
const id = ref(1)
const { data } = useQuery({
  queryKey: [props.side, id],
  queryFn: ({ queryKey }) => Promise.resolve(`item ${queryKey[1]}`),
})
</script>

<template>
  <button class="next" @click="id += 1">Next</button>
  <p class="data">{{ data }}</p>
</template>
