<script setup vapor>
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { ref } from 'vue'
import Marker from './Marker.vue'
import Provider from './Provider.vue'
import Watched from './Watched.vue'

const props = defineProps({ side: { type: String, required: true } })

// state: a query whose key changes, and a mutation.
const id = ref(1)
const { data } = useQuery({
  queryKey: [props.side, 'item', id],
  queryFn: ({ queryKey }) => Promise.resolve(`item ${queryKey[2]}`),
})
const mutation = useMutation({ mutationFn: value => Promise.resolve(`saved ${value}`) })

// inject: the client of the app, which VueQueryPlugin provides.
const client = useQueryClient()
client.setQueryData([props.side, 'marker'], 'app')

// cleanup: the observers of a query in a child that goes away.
const shown = ref(true)
const observers = ref('none')
function count() {
  const query = client.getQueryCache().find({ queryKey: [props.side, 'watched'] })
  observers.value = String(query?.getObserversCount() ?? 'no query')
}
</script>

<template>
  <p class="data">{{ data ?? 'loading' }}</p>
  <button class="next" type="button" @click="id += 1">Next</button>
  <p class="mutation">{{ mutation.status.value }} {{ mutation.data.value ?? 'none' }}</p>
  <button class="save" type="button" @click="mutation.mutate('x')">Save</button>
  <div class="app-client"><Marker :side="side" /></div>
  <Provider :side="side" />
  <Watched v-if="shown" :side="side" />
  <button class="count" type="button" @click="count">Count</button>
  <button class="remove" type="button" @click="shown = false">Remove</button>
  <p class="observers">{{ observers }}</p>
</template>
