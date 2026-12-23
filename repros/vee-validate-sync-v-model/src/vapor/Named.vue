<script setup vapor>
import { useField } from 'vee-validate'

defineProps({ text: { type: String, default: undefined } })

// modelPropName ties the value of the field to v-model:text.
const { value } = useField('named', undefined, { modelPropName: 'text' })
</script>

<template>
  <p class="named-inner">{{ value ?? 'empty' }}</p>
  <button class="named-type" type="button" @click="value = 'typed'">Type</button>
</template>
