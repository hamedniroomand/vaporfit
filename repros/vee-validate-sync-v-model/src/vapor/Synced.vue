<script setup vapor>
import { useField } from 'vee-validate'

defineProps({ modelValue: { type: String, default: undefined } })

// syncVModel ties the value of the field to v-model.
const { value } = useField('synced', undefined, { syncVModel: true })
</script>

<template>
  <p class="synced-inner">{{ value ?? 'empty' }}</p>
  <button class="synced-type" type="button" @click="value = 'typed'">Type</button>
</template>
