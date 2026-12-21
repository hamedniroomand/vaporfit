<script setup vapor>
import { Button, Input } from 'ant-design-vue'
import { ref } from 'vue'

const clicks = ref(0)
const text = ref('')

function inc() {
  clicks.value += 1
}
</script>

<template>
  <Button class="btn" @click="inc">Click</Button>
  <p class="clicks">{{ clicks }}</p>
  <Input class="field" v-model:value="text" />
  <p class="text">{{ text }}</p>
</template>
