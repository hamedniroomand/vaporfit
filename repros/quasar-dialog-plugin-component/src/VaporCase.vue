<script setup vapor>
import { QCard, QDialog, useDialogPluginComponent } from 'quasar'

defineEmits([...useDialogPluginComponent.emits])

const { dialogRef, onDialogHide, onDialogOK } = useDialogPluginComponent()
</script>

<template>
  <QDialog ref="dialogRef" @hide="onDialogHide">
    <QCard class="card">
      <button class="ok" @click="onDialogOK('saved')">OK</button>
    </QCard>
  </QDialog>
</template>
