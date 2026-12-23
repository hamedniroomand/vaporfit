<script setup>
import { Menu, MenuButton, MenuItems } from '@headlessui/vue'
import Btn from './VdomBtn.vue'
</script>

<template>
  <Menu>
    <MenuButton :as="Btn" class="menu-button">Options</MenuButton>
    <MenuItems class="menu-items"><a class="menu-item" href="#edit">Edit</a></MenuItems>
  </Menu>
</template>
