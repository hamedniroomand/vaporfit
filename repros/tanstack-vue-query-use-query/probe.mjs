export async function check(page, side) {
  const root = page.locator('#' + side)
  const before = await root.locator('.data').textContent()
  await root.locator('.next').click()
  await page.waitForTimeout(300)
  return { before, after: await root.locator('.data').textContent() }
}

export const expected = 'works'
