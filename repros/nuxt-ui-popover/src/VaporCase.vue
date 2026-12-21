<script setup vapor>
import UButton from '@nuxt/ui/components/Button.vue'
import UPopover from '@nuxt/ui/components/Popover.vue'
</script>

<template>
  <UPopover>
    <UButton class="trigger" label="Open" />
    <template #content>
      <div class="panel">Popover text</div>
    </template>
  </UPopover>
</template>
