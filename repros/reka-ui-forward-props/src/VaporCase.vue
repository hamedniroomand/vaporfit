<script setup vapor>
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger, useForwardPropsEmits } from 'reka-ui'

const props = defineProps({ defaultOpen: { type: Boolean, default: false } })
const emits = defineEmits(['update:open'])
const forwarded = useForwardPropsEmits(props, emits)
</script>

<template>
  <CollapsibleRoot v-bind="forwarded">
    <CollapsibleTrigger class="trigger">Toggle</CollapsibleTrigger>
    <CollapsibleContent class="content">Content</CollapsibleContent>
  </CollapsibleRoot>
</template>
