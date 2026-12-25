<script setup vapor>
import { useSplitAttrs } from 'quasar'

defineOptions({ inheritAttrs: false })

const { attributes, listeners } = useSplitAttrs()
</script>

<template>
  <div>
    <button class="btn" v-bind="{ ...attributes, ...listeners }">Save</button>
  </div>
</template>
