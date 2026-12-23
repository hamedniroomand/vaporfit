<script setup vapor>
import { Disclosure, DisclosureButton, DisclosurePanel, Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/vue'
</script>

<template>
  <Disclosure>
    <DisclosureButton as="template">
      <button class="toggle" type="button">Details</button>
    </DisclosureButton>
    <DisclosurePanel class="panel">The panel is open.</DisclosurePanel>
  </Disclosure>
  <Menu>
    <MenuButton class="menu-button">Options</MenuButton>
    <MenuItems class="menu-items">
      <MenuItem><a class="menu-item" href="#edit">Edit</a></MenuItem>
      <MenuItem><a class="menu-item" href="#copy">Copy</a></MenuItem>
    </MenuItems>
  </Menu>
</template>
