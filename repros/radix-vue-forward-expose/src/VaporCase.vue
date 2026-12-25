<script setup vapor>
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger, useForwardExpose } from 'radix-vue'

const { forwardRef } = useForwardExpose()
</script>

<template>
  <CollapsibleRoot :ref="forwardRef">
    <CollapsibleTrigger class="trigger">Toggle</CollapsibleTrigger>
    <CollapsibleContent>Content</CollapsibleContent>
  </CollapsibleRoot>
</template>
