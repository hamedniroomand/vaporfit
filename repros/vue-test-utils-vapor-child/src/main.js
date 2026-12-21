import { mount } from '@vue/test-utils'
import { vaporInteropPlugin } from 'vue'
import VaporParent from './VaporParent.vue'
import VdomParent from './VdomParent.vue'

// Each case mounts a VDOM parent with mount() from @vue/test-utils. VaporParent renders the Vapor
// child and VdomParent renders the VDOM child. The case clicks the button of the child with
// trigger() and reads the text with text(). The probe compares the two results.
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

window.cases = { vapor: test(VaporParent, 'vapor'), vdom: test(VdomParent, 'vdom') }
