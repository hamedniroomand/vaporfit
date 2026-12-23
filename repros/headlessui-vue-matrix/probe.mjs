// A D2 probe: each key of the result is one item of the matrix in data/README.md.
export async function check(page, side) {
  const root = page.locator('#' + side)
  const text = selector => root.locator(selector).textContent()
  const dialogs = () => page.locator(`.dialog-${side}`)

  // props: the parent sets the selected tab, and an element in `as` renders each MenuItem.
  await root.locator('.select-second').click()
  await page.waitForTimeout(50)
  const tabs = await root.locator('.tab-panel').allTextContents()
  await root.locator('.menu-button').click()
  await page.waitForTimeout(50)
  const items = await root.locator('.menu-item').evaluateAll(links => links.map(link => link.tagName + ' ' + link.textContent))
  await page.keyboard.press('Escape')
  await page.waitForTimeout(50)
  const props = { tabs, items, closed: await root.locator('.menu-item').count() }

  // events: a click on a tab emits change.
  await root.locator('.tab').first().click()
  await page.waitForTimeout(50)
  const events = { changes: await text('.changes'), panels: await root.locator('.tab-panel').allTextContents() }

  // v-model: the switch changes the parent value, and the parent value changes the switch.
  await root.locator('.switch').click()
  await page.waitForTimeout(50)
  const afterClick = [await text('.enabled'), await root.locator('.switch').getAttribute('aria-checked')]
  await root.locator('.disable').click()
  await page.waitForTimeout(50)
  const afterParent = [await text('.enabled'), await root.locator('.switch').getAttribute('aria-checked')]

  // provide-inject, attrs, slots and scoped slots: the button sits in a wrapper component.
  const button = root.locator('.toggle')
  const closed = await text('.slot-open')
  await button.click()
  await page.waitForTimeout(50)
  const opened = { slot: await text('.slot-open'), panels: await root.locator('.panel').count() }
  const modeBefore = await button.getAttribute('data-mode')
  await root.locator('.rename').click()
  await page.waitForTimeout(50)

  // template-ref: the Switch exposes el and $el.
  await root.locator('.read-ref').click()
  await page.waitForTimeout(50)
  const templateRef = await text('.ref-info')

  // teleport: the dialog renders in the body, outside the case.
  await root.locator('.open-dialog').click()
  await page.waitForTimeout(100)
  const teleport = {
    open: await dialogs().count(),
    inside: await root.locator(`.dialog-${side}`).count(),
    title: await dialogs().locator('h2, [id^="headlessui-dialog-title"]').first().textContent(),
  }
  await dialogs().locator('.close-dialog').click()
  await page.waitForTimeout(100)
  teleport.closed = await dialogs().count()

  // transition: the leave transition keeps the element, then removes it.
  await root.locator('.toggle-shown').click()
  await page.waitForTimeout(60)
  const leaving = await root.locator('.fading').count()
  await page.waitForTimeout(600)
  const left = await root.locator('.fading').count()
  await root.locator('.toggle-shown').click()
  await page.waitForTimeout(600)
  const back = await root.locator('.fading').count()

  // unmount: removing an open dialog removes its nodes and its scroll lock.
  await root.locator('.open-dialog').click()
  await page.waitForTimeout(100)
  const locked = await page.evaluate(() => document.documentElement.style.overflow)
  await dialogs().locator('.remove').click()
  await page.waitForTimeout(100)

  return {
    props,
    events,
    'v-model': { afterClick, afterParent },
    attrs: {
      class: await button.getAttribute('class'),
      style: await button.getAttribute('style'),
      data: await button.getAttribute('data-test'),
      mode: [modeBefore, await button.getAttribute('data-mode')],
      hits: await text('.hits'),
    },
    slots: await button.textContent(),
    'scoped-slots': { closed, opened: opened.slot },
    'provide-inject': { expanded: await button.getAttribute('aria-expanded'), panels: opened.panels },
    teleport,
    transition: { leaving, left, back },
    'template-ref': templateRef,
    unmount: {
      locked,
      dialogs: await dialogs().count(),
      switches: await root.locator('.switch').count(),
      overflow: await page.evaluate(() => document.documentElement.style.overflow),
    },
  }
}

export const expected = 'works'

export const groups = ['components']

// The VDOM result. The Vapor result must be the same.
export const baseline = {
  props: { tabs: ['', 'Panel B'], items: ['A Edit', 'A Copy'], closed: 0 },
  events: { changes: '0', panels: ['Panel A', ''] },
  'v-model': { afterClick: ['true', 'true'], afterParent: ['false', 'false'] },
  attrs: {
    class: 'toggle extra',
    style: 'color: rgb(255, 0, 0);',
    data: 'yes',
    mode: ['first', 'second'],
    hits: '1',
  },
  slots: 'More',
  'scoped-slots': { closed: 'closed', opened: 'open' },
  'provide-inject': { expanded: 'true', panels: 1 },
  teleport: { open: 1, inside: 0, title: 'Dialog title', closed: 0 },
  transition: { leaving: 1, left: 0, back: 1 },
  'template-ref': 'BUTTON BUTTON',
  unmount: { locked: 'hidden', dialogs: 0, switches: 0, overflow: '' },
}

export const notApplicable = {
  directives: '@headlessui/vue has no directives.',
}

// Items that break in a Vapor component, with the features in data/libraries/headlessui__vue.json.
export const broken = {
  'slot-vnodes': 'headlessui-vue/as-template',
  'user-component': 'headlessui-vue/as-component',
}
