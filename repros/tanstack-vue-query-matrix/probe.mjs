// A D2 probe: each key of the result is one item of the matrix in data/README.md.
export async function check(page, side) {
  const root = page.locator('#' + side)
  const text = selector => root.locator(selector).textContent()
  const click = async selector => {
    await root.locator(selector).click()
    await page.waitForTimeout(150)
  }
  await page.waitForTimeout(150)

  // state: a query before and after its key changes, and a mutation before and after it runs.
  const query = [await text('.data')]
  await click('.next')
  query.push(await text('.data'))
  const mutation = [await text('.mutation')]
  await click('.save')
  mutation.push(await text('.mutation'))

  // inject: the client of the app, and the client that a parent component provides.
  const inject = {
    app: await text('.app-client .marker'),
    parent: await text('.parent-client .marker'),
  }

  // cleanup: a query in a child has one observer, and none after the child goes away.
  await click('.count')
  const whileMounted = await text('.observers')
  await click('.remove')
  await click('.count')
  const afterUnmount = await text('.observers')

  return { state: { query, mutation }, inject, cleanup: { whileMounted, afterUnmount } }
}

export const expected = 'works'

export const groups = ['composables']

// The VDOM result. The Vapor result must be the same.
export const baseline = {
  state: { query: ['item 1', 'item 2'], mutation: ['idle none', 'success saved x'] },
  inject: { app: 'app', parent: 'parent' },
  cleanup: { whileMounted: '1', afterUnmount: '0' },
}

// Items that the probe does not test, and why.
export const notApplicable = {
  lifecycle:
    '@tanstack/vue-query registers no lifecycle hooks. Its composables stop their observers with onScopeDispose, which cleanup tests.',
  instance:
    '@tanstack/vue-query does not read the component instance. It finds the client with inject, which inject tests.',
  'element-ref': '@tanstack/vue-query takes no template refs or elements.',
  'global-properties':
    'VueQueryPlugin gives the client with app.provide and adds nothing to app.config.globalProperties.',
}
