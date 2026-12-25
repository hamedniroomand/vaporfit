<script setup vapor>
import {
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
  useForwardProps,
  useForwardPropsEmits,
} from 'radix-vue'

const props = defineProps({ defaultOpen: { type: Boolean, default: false } })
const emits = defineEmits(['update:open'])
const forwarded = useForwardPropsEmits(props, emits)
const forwardedProps = useForwardProps(props)
</script>

<template>
  <CollapsibleRoot v-bind="forwarded">
    <CollapsibleTrigger class="trigger">Toggle</CollapsibleTrigger>
    <CollapsibleContent>Props and events</CollapsibleContent>
  </CollapsibleRoot>
  <CollapsibleRoot v-bind="forwardedProps">
    <CollapsibleTrigger class="props-trigger">Toggle</CollapsibleTrigger>
    <CollapsibleContent>Props</CollapsibleContent>
  </CollapsibleRoot>
</template>
