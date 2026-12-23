<script setup vapor>
// A component between Disclosure and DisclosureButton. DisclosureButton must still find the
// Disclosure around it. The class, the style, the data attributes and the listener fall through
// to it, and one data attribute changes after the first render.
import { DisclosureButton } from '@headlessui/vue'

defineProps({ label: String, mode: String })
const emit = defineEmits(['hit'])

function hit() {
  emit('hit')
}
</script>

<template>
  <DisclosureButton
    class="toggle extra"
    style="color: rgb(255, 0, 0)"
    data-test="yes"
    :data-mode="mode"
    @click="hit"
  >
    {{ label }}
  </DisclosureButton>
</template>
