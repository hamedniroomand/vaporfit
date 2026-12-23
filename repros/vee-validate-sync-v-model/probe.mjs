// The value of a useField with syncVModel or modelPropName, inside the component and in the
// parent: at the first render, after the component changes it, and after the parent changes it.
export async function check(page, side) {
  const root = page.locator('#' + side)
  const text = selector => root.locator(selector).textContent()
  const result = {}
  for (const name of ['synced', 'named']) {
    const both = async () => ({ inner: await text(`.${name}-inner`), outer: await text(`.${name}-outer`) })
    const start = await both()
    await root.locator(`.${name}-type`).click()
    await page.waitForTimeout(100)
    const typed = await both()
    await root.locator(`.${name}-set`).click()
    await page.waitForTimeout(100)
    result[name] = { start, typed, set: await both() }
  }
  return result
}

export const expected = 'breaks'
