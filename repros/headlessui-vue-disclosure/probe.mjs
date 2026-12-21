export async function check(page, side) {
  const root = page.locator('#' + side)
  const before = await root.locator('.panel').count()
  await root.locator('.toggle').click()
  await page.waitForTimeout(100)
  return {
    before,
    expanded: await root.locator('.toggle').getAttribute('aria-expanded'),
    panel: await root.locator('.panel').allTextContents(),
  }
}

export const expected = 'works'
