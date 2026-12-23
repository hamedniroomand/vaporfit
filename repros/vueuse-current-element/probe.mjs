export async function check(page, side) {
  const root = page.locator('#' + side)
  await page.waitForTimeout(100)
  const read = async selector => ((await root.locator(selector).count()) > 0 ? root.locator(selector).textContent() : 'missing')
  return { current: await read('.current'), parent: await read('.parent') }
}

export const expected = 'breaks'
