<script setup vapor>
import { motion } from 'motion-v'
import { ref } from 'vue'

const dim = ref(false)
</script>

<template>
  <button class="toggle" @click="dim = !dim">Toggle</button>
  <motion.div
    class="box"
    :animate="{ opacity: dim ? 0.5 : 1 }"
    :transition="{ duration: 0 }"
    >Box</motion.div
  >
</template>
