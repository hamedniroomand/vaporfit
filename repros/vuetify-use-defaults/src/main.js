import { createApp, vaporInteropPlugin } from 'vue'
import { createVuetify } from 'vuetify'
import App from './App.vue'

const vuetify = createVuetify({ defaults: { DemoLabel: { label: 'from the defaults' } } })

createApp(App).use(vaporInteropPlugin).use(vuetify).mount('#app')
