<script setup>
import { markRaw, reactive, watch } from 'vue'
import VaporCase from './VaporCase.vue'
import VdomCase from './VdomCase.vue'

// Something to listen to.
const channel = new BroadcastChannel('ping')
setInterval(() => {
  window.dispatchEvent(new Event('ping'))
  channel.postMessage('ping')
}, 100)

function side(id, title, component) {
  const state = reactive({
    id,
    title,
    component: markRaw(component),
    shown: true,
    mounted: {},
    removed: {},
    pickerState: 'closed',
  })
  // The post flush runs after the component is gone, so `removed` has only the calls after it.
  let calls = state.mounted
  watch(
    () => state.shown,
    () => (calls = state.removed),
    { flush: 'post' },
  )
  state.log = name => (calls[name] = (calls[name] ?? 0) + 1)
  state.picker = value => (state.pickerState = value)
  return state
}

const sides = [
  side('vdom', 'VDOM component', VdomCase),
  side('vapor', 'Vapor component', VaporCase),
]
</script>

<template>
  <template v-for="item in sides" :key="item.id">
    <h2>{{ item.title }}</h2>
    <div :id="item.id">
      <component
        :is="item.component"
        v-if="item.shown"
        :log="item.log"
        :picker="item.picker"
        @remove="item.shown = false"
      />
      <p>File picker: <span class="picker">{{ item.pickerState }}</span></p>
      <p>Calls while the component is mounted:</p>
      <pre class="mounted">{{ item.mounted }}</pre>
      <p>Calls after the component is removed:</p>
      <pre class="removed">{{ item.removed }}</pre>
    </div>
  </template>
</template>
