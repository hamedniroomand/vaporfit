<script setup vapor>
import { ElInput, useAttrs } from 'element-plus'

defineOptions({ inheritAttrs: false })

const attrs = useAttrs()
</script>

<template>
  <div>
    <ElInput v-bind="attrs" />
  </div>
</template>
