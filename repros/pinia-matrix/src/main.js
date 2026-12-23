import { createApp, vaporInteropPlugin } from 'vue'
import App from './App.vue'
import { appPinia } from './pinias.js'

createApp(App).use(vaporInteropPlugin).use(appPinia).mount('#app')
