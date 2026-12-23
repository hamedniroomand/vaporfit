<script setup vapor>
import { useDate, useDisplay, useHotkey, useLocale, useRtl } from 'vuetify'
import { ref } from 'vue'

const { mobile } = useDisplay(undefined, 'demo-case')
const { current } = useLocale()
const { isRtl } = useRtl()
const year = useDate().format('2026-06-15', 'year')
const presses = ref(0)
useHotkey('x', () => {
  presses.value += 1
})

function setLocale() {
  current.value = 'fa'
}
</script>

<template>
  <p class="mobile">{{ mobile }}</p>
  <p class="locale">{{ current }}</p>
  <p class="rtl">{{ isRtl }}</p>
  <p class="year">{{ year }}</p>
  <p class="presses">{{ presses }}</p>
  <button class="set-locale" type="button" @click="setLocale">Set the locale</button>
</template>
