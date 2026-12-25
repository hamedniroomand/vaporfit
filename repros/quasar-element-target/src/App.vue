<script setup>
import { markRaw, onMounted, reactive, watch } from 'vue'
import VaporCase from './VaporCase.vue'
import VdomCase from './VdomCase.vue'

const outside = id => () => document.querySelector(`#${id} .outside`)

function side(id, title, component) {
  const state = reactive({ id, title, component: markRaw(component), shown: false, mounted: {}, removed: {} })
  // The post flush runs after the component is gone, so `removed` has only the calls after it.
  let calls = state.mounted
  watch(
    () => state.shown,
    shown => {
      if (!shown) calls = state.removed
    },
    { flush: 'post' },
  )
  state.log = name => (calls[name] = (calls[name] ?? 0) + 1)
  return state
}

const sides = [
  side('vdom', 'VDOM component', VdomCase),
  side('vapor', 'Vapor component', VaporCase),
]

// The outside elements are in the page before the setup of the components runs.
onMounted(() => {
  for (const item of sides) item.shown = true
})
</script>

<template>
  <template v-for="item in sides" :key="item.id">
    <h2>{{ item.title }}</h2>
    <div :id="item.id">
      <div class="outside">Element of App.vue</div>
      <component
        :is="item.component"
        v-if="item.shown"
        :log="item.log"
        :outside="outside(item.id)"
        @remove="item.shown = false"
      />
      <p>Calls while the component is mounted:</p>
      <pre class="mounted">{{ item.mounted }}</pre>
      <p>Calls after the component is removed:</p>
      <pre class="removed">{{ item.removed }}</pre>
    </div>
  </template>
  <div style="height: 3000px"></div>
</template>
