// A D2 probe: each key of the result is one item of the matrix in data/README.md.
export async function check(page, side) {
  const root = page.locator('#' + side)
  const before = await root.locator('.state').textContent()
  await root.locator('.inc').click()
  await page.waitForTimeout(50)
  const after = await root.locator('.state').textContent()
  const whileMounted = await root.locator('.log').textContent()
  const pinia = await root.locator('.pinia').textContent()
  await root.locator('.hide').click()
  await page.waitForTimeout(50)
  await root.locator('.outside').click()
  await page.waitForTimeout(50)
  return {
    state: [before, after],
    inject: pinia,
    cleanup: {
      users: await root.locator('.state').count(),
      count: await root.locator('.n').textContent(),
      whileMounted,
      afterUnmount: await root.locator('.log').textContent(),
    },
  }
}

export const expected = 'works'

export const groups = ['composables']

// The VDOM result. The Vapor result must be the same.
export const baseline = {
  state: ['0 0', '1 2'],
  inject: 'app',
  cleanup: { users: 0, count: '2', whileMounted: '1 1', afterUnmount: '1 1' },
}

export const notApplicable = {
  lifecycle: 'Pinia registers no lifecycle hooks in a component.',
  instance: 'Pinia reads the component instance only in a development build, for the devtools.',
  'element-ref': 'Pinia takes no element refs.',
}

// An item that breaks in a Vapor component, with the feature in data/libraries/pinia.json.
export const broken = {
  'global-properties': 'pinia/global-properties',
}
