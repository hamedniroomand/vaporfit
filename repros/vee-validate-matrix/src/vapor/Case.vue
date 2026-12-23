<script setup vapor>
import Components from './Components.vue'
import Composables from './Composables.vue'
import Mounted from './Mounted.vue'
import MountedForm from './MountedForm.vue'
</script>

<template>
  <div class="components"><Components /></div>
  <div class="composables"><Composables /></div>
  <div class="lifecycle">
    <Mounted />
    <MountedForm />
  </div>
</template>
