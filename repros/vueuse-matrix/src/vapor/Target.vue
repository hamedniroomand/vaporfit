<script setup vapor>
import {
  useCurrentElement,
  useElementBounding,
  useElementSize,
  useParentElement,
} from '@vueuse/core'
import { onMounted, ref, useTemplateRef } from 'vue'

const box = useTemplateRef('box')
const { width } = useElementBounding(box)
const size = useElementSize(box)
const parent = useParentElement(box)
const current = useCurrentElement(box)
const currentClass = ref('none')
const wide = ref(false)

// The template does not read current: useCurrentElement triggers it on each update.
onMounted(() => {
  currentClass.value = current.value?.className ?? 'none'
})

function widen() {
  wide.value = true
}
</script>

<template>
  <div class="target-parent">
    <div ref="box" class="box" :style="{ width: wide ? '120px' : '80px', height: '20px' }">box</div>
  </div>
  <p class="bounding">{{ width }}</p>
  <p class="size">{{ size.width }}</p>
  <p class="parent">{{ parent?.className ?? 'none' }}</p>
  <p class="current">{{ currentClass }}</p>
  <button class="widen" type="button" @click="widen">Widen</button>
</template>
