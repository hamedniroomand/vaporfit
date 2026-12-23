<script setup vapor>
import { ref } from 'vue'
import Named from './Named.vue'
import Synced from './Synced.vue'

const synced = ref('start')
const named = ref('start')
</script>

<template>
  <Synced v-model="synced" />
  <p class="synced-outer">{{ synced }}</p>
  <button class="synced-set" type="button" @click="synced = 'outer'">Set</button>
  <Named v-model:text="named" />
  <p class="named-outer">{{ named }}</p>
  <button class="named-set" type="button" @click="named = 'outer'">Set</button>
</template>
