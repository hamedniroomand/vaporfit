<script setup vapor>
import {
  useDropZone,
  useElementSize,
  useIntersection,
  useMutation,
  useScroll,
  useSoftFullscreen,
} from 'quasar'
import { useTemplateRef } from 'vue'

const props = defineProps({
  log: { type: Function, required: true },
  outside: { type: Function, required: true },
})
const emit = defineEmits(['remove'])
const box = useTemplateRef('box')

// Without a target, each composable takes the root element of the component.
for (const [name, target] of [
  ['root', undefined],
  ['ref', box],
  ['outside', props.outside],
]) {
  useElementSize({ target, onResize: () => props.log(`useElementSize ${name}`) })
  useIntersection({ target, onIntersect: () => props.log(`useIntersection ${name}`) })
  useMutation({ target, onMutation: () => props.log(`useMutation ${name}`) })
  useDropZone({ target, onEnter: () => props.log(`useDropZone ${name}`) })
  useScroll({ target, onScroll: () => props.log(`useScroll ${name}`) })
}

const fullRoot = useSoftFullscreen()
const fullRef = useSoftFullscreen({ target: box })

function tryFullscreen(name, { setFullscreen, inFullscreen, exitFullscreen }) {
  setFullscreen()
  if (inFullscreen.value) props.log(`useSoftFullscreen ${name}`)
  exitFullscreen()
}

function full() {
  tryFullscreen('root', fullRoot)
  tryFullscreen('ref', fullRef)
}

// The unmount must take the box out of the full screen mode.
function remove() {
  fullRef.setFullscreen()
  emit('remove')
}
</script>

<template>
  <div class="root">
    <div ref="box" class="box">Box</div>
    <button class="full" @click="full">Full screen</button>
    <button class="remove" @click="remove">Remove</button>
  </div>
</template>
