// A D2 probe: each key of the result is one item of the matrix in data/README.md.
export async function check(page, side) {
  const root = page.locator('#' + side)
  const at = selector => root.locator(selector).first()
  const text = selector => at(selector).textContent()
  const click = async selector => {
    await at(selector).click()
    await page.waitForTimeout(100)
  }
  const fill = async (selector, value) => {
    await at(selector).fill(value)
    await at(selector).blur()
    await page.waitForTimeout(100)
  }
  // The elements in a wrapper: tag, class and role.
  const children = selector =>
    at(selector).evaluate(node =>
      [...node.children].map(child =>
        [child.tagName, child.className, child.getAttribute('role')].filter(Boolean).join(' '),
      ),
    )
  await page.waitForTimeout(150)

  // components
  const props = [await text('.props-error')]
  await click('.props-change')
  props.push(await text('.props-error'))

  await click('.events-submit')
  const events = [await text('.events-result')]
  await fill('.events-input', 'a@b.c')
  await click('.events-submit')
  events.push(await text('.events-result'))

  const vModel = [[await at('.v-model-input').inputValue(), await text('.v-model-outer')]]
  await fill('.v-model-input', 'typed')
  vModel.push([await at('.v-model-input').inputValue(), await text('.v-model-outer')])
  await click('.v-model-set')
  vModel.push([await at('.v-model-input').inputValue(), await text('.v-model-outer')])

  const input = at('.attrs-input')
  const attrsFirst = {
    tag: await input.evaluate(node => node.tagName),
    width: await input.evaluate(node => node.style.width),
    mode: await input.getAttribute('data-mode'),
  }
  await input.focus()
  await page.waitForTimeout(50)
  await click('.attrs-change')
  const attrs = { ...attrsFirst, focused: await text('.attrs-focused'), modeAfter: await input.getAttribute('data-mode') }

  const slots = [await text('.slots-text')]
  await click('.slots-change')
  slots.push(await text('.slots-text'))

  const scoped = [await text('.scoped-values')]
  await fill('.scoped-input', 'x')
  scoped.push(await text('.scoped-values'), await text('.scoped-error'))
  await fill('.scoped-input', '')
  scoped.push(await text('.scoped-error'))

  const vnodes = {
    slotted: await children('.vnodes-slotted'),
    plain: await children('.vnodes-plain'),
    field: await children('.vnodes-field'),
  }

  await fill('.inject-input', 'deep value')
  const provideInject = await text('.inject-values')

  await click('.ref-run')
  const templateRef = await text('.ref-result')

  await fill('.user-input', 'typed')
  const userComponent = await text('.user-values')

  const unmount = { inputs: [await root.locator('.unmount-input').count()], values: [await text('.unmount-values')] }
  await click('.unmount-remove')
  unmount.inputs.push(await root.locator('.unmount-input').count())
  unmount.values.push(await text('.unmount-values'))

  // composables
  const state = [await text('.state-values')]
  await fill('.state-input', 'typed')
  state.push(await text('.state-values'))

  await click('.inject-submit')
  const inject = [await text('.inject-result')]
  await fill('.child-input', 'child value')
  await fill('.field-input', 'field value')
  await click('.inject-submit')
  inject.push(await text('.inject-result'))

  const lifecycle = { field: await text('.mounted-field'), form: await text('.mounted-form') }

  await click('.cleanup-remove')
  await click('.inject-submit')
  const cleanup = { childInputs: await root.locator('.child-input').count(), submit: await text('.inject-result') }

  return {
    props,
    events,
    'v-model': vModel,
    attrs,
    slots,
    'scoped-slots': scoped,
    'slot-vnodes': vnodes,
    'provide-inject': provideInject,
    'template-ref': templateRef,
    'user-component': userComponent,
    unmount,
    state,
    lifecycle,
    inject,
    cleanup,
  }
}

export const expected = 'works'

export const groups = ['components', 'composables']

// The VDOM result. The Vapor result must be the same.
export const baseline = {
  props: ['first error', 'second error'],
  events: ['invalid {"email":"required"}', 'submit {"email":"a@b.c"}'],
  'v-model': [
    ['start', 'start'],
    ['typed', 'typed'],
    ['outer', 'outer'],
  ],
  attrs: { tag: 'INPUT', width: '120px', mode: 'first', focused: '1', modeAfter: 'second' },
  slots: ['first', 'second'],
  'scoped-slots': ['{} false', '{"scoped":"x"} true', 'none', 'required'],
  'slot-vnodes': { slotted: ['B'], plain: ['SPAN alert'], field: ['INPUT vnodes-input'] },
  'provide-inject': '{"deep":"deep value"}',
  'template-ref': '{"valid":true,"values":{"viaRef":"set"}}',
  'user-component': '{"custom":"typed"}',
  unmount: { inputs: [1, 0], values: ['{"temp":"temp value"}', '{}'] },
  state: ['{"name":"start"} false', '{"name":"typed"} true'],
  lifecycle: { field: 'required', form: '{"early":"required"}' },
  inject: [
    'invalid {"child":"required","field":"required"}',
    'submit {"name":"typed","child":"child value","field":"field value"}',
  ],
  cleanup: { childInputs: 0, submit: 'submit {"name":"typed","field":"field value"}' },
}

// Items that the probe does not test, and why.
export const notApplicable = {
  teleport: 'vee-validate renders no Teleport.',
  transition: 'vee-validate renders no Transition.',
  directives: 'vee-validate has no directives.',
  'element-ref':
    'vee-validate takes no template refs or elements. useField and defineField give values and handlers that the template binds.',
  'global-properties':
    'vee-validate has no app plugin and adds nothing to app.config.globalProperties.',
}

// Items that break in a Vapor component, with the features in data/libraries/vee-validate.json.
export const broken = {
  instance: 'vee-validate/next-to-use-form',
}
