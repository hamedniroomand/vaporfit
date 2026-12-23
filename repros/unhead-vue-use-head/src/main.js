import { createApp, vaporInteropPlugin } from 'vue'
import { createHead } from '@unhead/vue/client'
import App from './App.vue'

createApp(App).use(vaporInteropPlugin).use(createHead()).mount('#app')
