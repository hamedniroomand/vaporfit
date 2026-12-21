<script setup vapor>
import { flip, offset, useFloating } from '@floating-ui/vue'
import { ref } from 'vue'

const reference = ref(null)
const floating = ref(null)
const open = ref(false)
const { floatingStyles, placement } = useFloating(reference, floating, {
  placement: 'bottom-start',
  middleware: [offset(8), flip()],
})
</script>

<template>
  <button ref="reference" class="reference" type="button" @click="open = !open">Toggle</button>
  <div v-if="open" ref="floating" class="floating" :style="floatingStyles">
    Floating {{ placement }}
  </div>
</template>
