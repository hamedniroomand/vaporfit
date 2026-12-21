import { createApp, h } from 'vue'
import VaporCase from './VaporCase.vue'
import VdomCase from './VdomCase.vue'

// Two apps without vaporInteropPlugin. The VDOM app mounts first, so an error in the
// Vapor app does not stop it.
createApp({ render: () => h(VdomCase) }).mount('#vdom')
createApp({ render: () => h(VaporCase) }).mount('#vapor')
