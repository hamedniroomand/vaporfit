import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

// One store for each side, so that the two cases do not share state.
const definitions = {}

export function useSideStore(side) {
  definitions[side] ??= defineStore(`matrix-${side}`, () => {
    const n = ref(0)
    const double = computed(() => n.value * 2)
    function inc() {
      n.value += 1
    }
    return { n, double, inc }
  })
  return definitions[side]()
}
