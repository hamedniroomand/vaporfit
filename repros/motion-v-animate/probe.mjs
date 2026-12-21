export async function check(page, side) {
  const root = page.locator('#' + side)
  const opacity = () => root.locator('.box').evaluate(element => getComputedStyle(element).opacity)
  const before = await opacity()
  await root.locator('.toggle').click()
  await page.waitForTimeout(300)
  return { before, after: await opacity() }
}

export const expected = 'works'
