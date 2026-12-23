export async function check(page, side) {
  const tags = () => page.evaluate(name => document.querySelectorAll(`script[src*="vaporfit${name}"]`).length, side)
  await page.waitForTimeout(100)
  const mounted = { tags: await tags(), runs: await page.evaluate(name => window['vaporfit' + name] ?? 0, side) }
  await page.locator('#' + side + ' .remove').click()
  await page.waitForTimeout(100)
  return { mounted, afterUnmount: await tags() }
}

export const expected = 'breaks'
