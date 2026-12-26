<script setup vapor>
import {
  useAnimationFrame,
  useBroadcastChannel,
  useEventListener,
  useEventSource,
  useFilePicker,
  useIdle,
  useInterval,
  useKeyboardShortcut,
  useObjectUrl,
  useTick,
  useTimeout,
  useWebSocket,
  useWebWorker,
  useWebWorkerFn,
} from 'quasar'
import { onMounted } from 'vue'

const props = defineProps({
  log: { type: Function, required: true },
  picker: { type: Function, required: true },
})
const emit = defineEmits(['remove'])

// These run until something stops them.
const { registerInterval } = useInterval()
useEventListener(window, 'ping', () => props.log('useEventListener'))
useKeyboardShortcut('k', () => props.log('useKeyboardShortcut'))
useIdle({ timeout: 100, onIdle: () => props.log('useIdle') })
useBroadcastChannel('ping', { onMessage: () => props.log('useBroadcastChannel') })
const worker = URL.createObjectURL(new Blob(['setInterval(() => postMessage(1), 100)']))
useWebWorker(() => new Worker(worker), { onMessage: () => props.log('useWebWorker') })

// These run once for each start(). The two URLs have no server. One retry is enough: Chrome slows
// down a page with many failed sockets.
const autoReconnect = { retries: 1, delay: 100 }
const { openSocket } = useWebSocket('/no-socket', {
  lazy: true,
  autoReconnect,
  onReconnect: () => props.log('useWebSocket'),
})
const { openSource } = useEventSource('/no-event-source', {
  lazy: true,
  autoReconnect,
  onReconnect: () => props.log('useEventSource'),
})
const { registerTimeout } = useTimeout()
const { registerTick } = useTick()
const { registerAnimationFrame } = useAnimationFrame()
const { runWorkerFn } = useWebWorkerFn(() => new Promise(resolve => setTimeout(resolve, 100)))

function start() {
  openSocket()
  openSource()
  registerTimeout(() => props.log('useTimeout'), 100)
  registerTick(() => props.log('useTick'))
  registerAnimationFrame(() => props.log('useAnimationFrame'))
  runWorkerFn().then(
    () => props.log('useWebWorkerFn'),
    () => {},
  )
}

onMounted(() => {
  registerInterval(() => props.log('useInterval'), 100)
  start()
})

function remove() {
  emit('remove')
  start()
}

// The unmount revokes the URL and settles the promise of the open file picker.
const { objectUrl } = useObjectUrl(new Blob(['text']))
const { openFilePicker } = useFilePicker()

function pick() {
  props.picker('open')
  openFilePicker().then(() => props.picker('settled'))
}
</script>

<template>
  <p>
    <a class="url" :href="objectUrl">Object URL</a>
    <button class="pick" @click="pick">Pick a file</button>
    <button class="remove" @click="remove">Remove</button>
  </p>
</template>
