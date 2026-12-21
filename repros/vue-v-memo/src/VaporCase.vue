<script setup vapor>
import { ref } from 'vue'

const count = ref(0)
</script>

<template>
  <p class="target" v-memo="[count]">Count {{ count }}</p>
  <button class="add" type="button" @click="count++">Add</button>
</template>
