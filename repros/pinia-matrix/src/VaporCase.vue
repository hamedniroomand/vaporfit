<script setup vapor>
import { setActivePinia } from 'pinia'
import { reactive, ref } from 'vue'
import VaporUser from './VaporUser.vue'
import { appPinia, otherPinia } from './pinias.js'
import { useSideStore } from './store.js'

const log = reactive({ mutations: 0, actions: 0 })
const shown = ref(true)
setActivePinia(otherPinia)
const store = useSideStore('vapor')
const pinia = appPinia.state.value[store.$id] === undefined ? 'other' : 'app'

function hide() {
  shown.value = false
}

function incOutside() {
  store.inc()
}
</script>

<template>
  <VaporUser v-if="shown" side="vapor" :log="log" />
  <p class="pinia">{{ pinia }}</p>
  <p class="log">{{ log.mutations }} {{ log.actions }}</p>
  <p class="n">{{ store.n }}</p>
  <button class="hide" type="button" @click="hide">Hide</button>
  <button class="outside" type="button" @click="incOutside">Inc from outside</button>
</template>
