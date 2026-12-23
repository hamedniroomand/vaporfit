import { createApp, vaporInteropPlugin } from 'vue'
import { VueQueryPlugin } from '@tanstack/vue-query'
import App from './App.vue'

createApp(App).use(vaporInteropPlugin).use(VueQueryPlugin).mount('#app')
