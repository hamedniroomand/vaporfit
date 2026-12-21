import './main.css'
import ui from '@nuxt/ui/vue-plugin'
import { createApp, vaporInteropPlugin } from 'vue'
import App from './App.vue'

createApp(App).use(vaporInteropPlugin).use(ui).mount('#app')
