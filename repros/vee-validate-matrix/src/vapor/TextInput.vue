<script setup vapor>
defineProps({ modelValue: { type: String, default: undefined } })
defineEmits(['update:modelValue'])
</script>

<template>
  <input
    class="user-input"
    :value="modelValue"
    @input="$emit('update:modelValue', $event.target.value)"
  />
</template>
