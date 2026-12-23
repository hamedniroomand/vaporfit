import { createPinia } from 'pinia'

// The app installs appPinia. Each case makes otherPinia active before it uses a store, so a store
// comes from appPinia only when Pinia finds it through inject() in the component.
export const appPinia = createPinia()
export const otherPinia = createPinia()
