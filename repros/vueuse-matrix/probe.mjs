// A D2 probe: each key of the result is one item of the matrix in data/README.md.
export async function check(page, side) {
  const root = page.locator('#' + side)
  const text = selector => root.locator(selector).textContent()
  const ticks = async () => Number(await text('.ticks'))
  const ping = () => page.evaluate(name => window.dispatchEvent(new Event('vaporfit-ping-' + name)), side)

  // state: a counter in the template, before and after it changes.
  const count = await text('.count')
  await root.locator('.inc').click()
  await page.waitForTimeout(50)
  const state = [count, await text('.count')]

  // inject: a state that a parent provides, the same state with no provider, and a local value.
  const inject = {
    inside: await text('.inside .injected'),
    outside: await text('.outside .injected'),
    local: await text('.local'),
  }

  // element-ref: the composables take a template ref as their target, and follow its size.
  await page.waitForTimeout(100)
  const first = [await text('.bounding'), await text('.size')]
  await root.locator('.widen').click()
  await page.waitForTimeout(150)
  const elementRef = {
    bounding: [first[0], await text('.bounding')],
    size: [first[1], await text('.size')],
    parent: await text('.parent'),
    current: await text('.current'),
  }

  // cleanup: a window listener and an interval run while the component is mounted, then stop.
  await ping()
  await page.waitForTimeout(50)
  const ticksMounted = await ticks()
  await page.waitForTimeout(100)
  const whileMounted = { pings: await text('.pings'), ticking: (await ticks()) > ticksMounted }
  await root.locator('.remove').click()
  await page.waitForTimeout(50)
  await ping()
  const ticksRemoved = await ticks()
  await page.waitForTimeout(100)
  const afterUnmount = { pings: await text('.pings'), ticking: (await ticks()) > ticksRemoved }

  return { state, inject, 'element-ref': elementRef, cleanup: { whileMounted, afterUnmount } }
}

export const expected = 'works'

export const groups = ['composables']

// The VDOM result. The Vapor result must be the same.
export const baseline = {
  state: ['1', '2'],
  inject: { inside: 'provided', outside: 'none', local: 'local' },
  'element-ref': {
    bounding: ['80', '120'],
    size: ['80', '120'],
    parent: 'target-parent',
    current: 'box',
  },
  cleanup: {
    whileMounted: { pings: '1', ticking: true },
    afterUnmount: { pings: '1', ticking: false },
  },
}

// Items that the probe does not test, and why.
export const notApplicable = {
  'global-properties': '@vueuse/core exports functions and has no plugin, so it adds no global properties.',
}

// Items that break in a Vapor component, with the features in data/libraries/vueuse__core.json.
export const broken = {
  lifecycle: 'vueuse/use-script-tag',
  instance: 'vueuse/use-mounted',
}
