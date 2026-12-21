<script setup vapor>
const props = defineProps({ side: String })
const count = useState(`count-${props.side}`, () => 0)
</script>

<template>
  <button class="add" type="button" @click="count++">Count {{ count }}</button>
</template>
