<script setup vapor>
import { useVirtualizer } from '@tanstack/vue-virtual'
import { computed, ref } from 'vue'

const scroller = ref(null)
const virtualizer = useVirtualizer({
  count: 1000,
  getScrollElement: () => scroller.value,
  estimateSize: () => 20,
  overscan: 0,
})
const items = computed(() => virtualizer.value.getVirtualItems())
const total = computed(() => virtualizer.value.getTotalSize())
</script>

<template>
  <div ref="scroller" class="scroller" style="height: 100px; overflow: auto">
    <div :style="{ height: `${total}px`, position: 'relative' }">
      <div
        v-for="item in items"
        :key="item.key"
        class="row"
        :style="{ position: 'absolute', top: 0, height: '20px', transform: `translateY(${item.start}px)` }"
      >
        Row {{ item.index }}
      </div>
    </div>
  </div>
</template>
