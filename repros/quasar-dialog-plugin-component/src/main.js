import { createApp, vaporInteropPlugin } from 'vue'
import { Dialog, Quasar } from 'quasar'
import App from './App.vue'

createApp(App).use(vaporInteropPlugin).use(Quasar, { plugins: { Dialog } }).mount('#app')
