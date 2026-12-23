<script setup vapor>
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Disclosure,
  DisclosurePanel,
  Menu,
  MenuButton,
  MenuItem,
  MenuItems,
  Switch,
  Tab,
  TabGroup,
  TabList,
  TabPanel,
  TabPanels,
  TransitionRoot,
} from '@headlessui/vue'
import { ref, useTemplateRef } from 'vue'
import VaporWrapper from './VaporWrapper.vue'

const side = 'vapor'
const tab = ref(0)
const changes = ref([])
const enabled = ref(false)
const label = ref('Details')
const mode = ref('first')
const hits = ref(0)
const dialogOpen = ref(false)
const shown = ref(true)
const mounted = ref(true)
const switchRef = useTemplateRef('switch')
const refInfo = ref('')

function selectSecond() {
  tab.value = 1
}

function onChange(index) {
  changes.value = [...changes.value, index]
  tab.value = index
}

function disable() {
  enabled.value = false
}

function rename() {
  label.value = 'More'
  mode.value = 'second'
}

function hit() {
  hits.value += 1
}

function readRef() {
  const exposed = switchRef.value
  refInfo.value = [exposed?.el?.tagName ?? 'none', exposed?.$el?.tagName ?? 'none'].join(' ')
}

function openDialog() {
  dialogOpen.value = true
}

function closeDialog() {
  dialogOpen.value = false
}

function toggleShown() {
  shown.value = !shown.value
}

function remove() {
  mounted.value = false
}
</script>

<template>
  <TabGroup :selected-index="tab" @change="onChange">
    <TabList>
      <Tab class="tab">A</Tab>
      <Tab class="tab">B</Tab>
    </TabList>
    <TabPanels>
      <TabPanel class="tab-panel">Panel A</TabPanel>
      <TabPanel class="tab-panel">Panel B</TabPanel>
    </TabPanels>
  </TabGroup>
  <button class="select-second" type="button" @click="selectSecond">Select B</button>

  <Menu>
    <MenuButton class="menu-button">Options</MenuButton>
    <MenuItems>
      <MenuItem as="a" class="menu-item" href="#edit">Edit</MenuItem>
      <MenuItem as="a" class="menu-item" href="#copy">Copy</MenuItem>
    </MenuItems>
  </Menu>
  <p class="changes">{{ changes.join(',') }}</p>

  <Disclosure v-slot="{ open }">
    <p class="slot-open">{{ open ? 'open' : 'closed' }}</p>
    <VaporWrapper :label="label" :mode="mode" @hit="hit" />
    <DisclosurePanel class="panel">The panel is open.</DisclosurePanel>
  </Disclosure>
  <button class="rename" type="button" @click="rename">Rename</button>
  <p class="hits">{{ hits }}</p>

  <template v-if="mounted">
    <Switch ref="switch" v-model="enabled" class="switch">Switch</Switch>
    <p class="enabled">{{ enabled }}</p>
    <button class="disable" type="button" @click="disable">Disable</button>
    <button class="read-ref" type="button" @click="readRef">Read ref</button>
    <p class="ref-info">{{ refInfo }}</p>

    <button class="open-dialog" type="button" @click="openDialog">Open</button>
    <Dialog :open="dialogOpen" @close="closeDialog">
      <DialogPanel :class="`dialog dialog-${side}`">
        <DialogTitle>Dialog title</DialogTitle>
        <button class="close-dialog" type="button" @click="closeDialog">Close</button>
        <button class="remove" type="button" @click="remove">Remove</button>
      </DialogPanel>
    </Dialog>
  </template>

  <button class="toggle-shown" type="button" @click="toggleShown">Toggle</button>
  <TransitionRoot
    :show="shown"
    enter="fade"
    enter-from="faded"
    leave="fade"
    leave-to="faded"
  >
    <p class="fading">Fading</p>
  </TransitionRoot>
</template>
