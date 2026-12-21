<script setup vapor>
import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/vue'
</script>

<template>
  <Disclosure>
    <DisclosureButton class="toggle">Details</DisclosureButton>
    <DisclosurePanel class="panel">The panel is open.</DisclosurePanel>
  </Disclosure>
</template>
