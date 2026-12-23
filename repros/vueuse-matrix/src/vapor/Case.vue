<script setup vapor>
import { useCounter } from '@vueuse/core'
import { reactive, ref } from 'vue'
import Injected from './Injected.vue'
import Listener from './Listener.vue'
import Local from './Local.vue'
import Provider from './Provider.vue'
import Target from './Target.vue'

defineProps({ side: String })
const { count, inc } = useCounter(1)
const alive = ref(true)
const counter = reactive({ pings: 0, ticks: 0 })

function add() {
  inc()
}

function remove() {
  alive.value = false
}
</script>

<template>
  <p class="count">{{ count }}</p>
  <button class="inc" type="button" @click="add">Add</button>
  <div class="inside"><Provider /></div>
  <div class="outside"><Injected /></div>
  <Local />
  <Target />
  <p class="pings">{{ counter.pings }}</p>
  <p class="ticks">{{ counter.ticks }}</p>
  <button class="remove" type="button" @click="remove">Remove</button>
  <Listener v-if="alive" :side="side" :counter="counter" />
</template>
