<script setup vapor>
import { Menu, MenuButton, MenuItems } from '@headlessui/vue'
import Btn from './VaporBtn.vue'
</script>

<template>
  <Menu>
    <MenuButton :as="Btn" class="menu-button">Options</MenuButton>
    <MenuItems class="menu-items"><a class="menu-item" href="#edit">Edit</a></MenuItems>
  </Menu>
</template>
