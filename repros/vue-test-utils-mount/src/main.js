import { mount } from '@vue/test-utils'
import { vaporInteropPlugin } from 'vue'
import VaporCase from './VaporCase.vue'
import VdomCase from './VdomCase.vue'

// Each case mounts one component with mount() from @vue/test-utils, clicks the button with
// trigger(), and reads the text with text(). The probe compares the two results.
// An error is a result too: the probe compares it with the result of the VDOM case.
function test(component, id) {
  return async () => {
    try {
      const wrapper = mount(component, {
        attachTo: document.getElementById(id),
        global: { plugins: [vaporInteropPlugin] },
      })
      const before = wrapper.find('.clicks').text()
      await wrapper.find('.btn').trigger('click')
      return { before, after: wrapper.find('.clicks').text() }
    } catch (error) {
      return { error: `${error.name}: ${error.message}` }
    }
  }
}

window.cases = { vapor: test(VaporCase, 'vapor'), vdom: test(VdomCase, 'vdom') }
