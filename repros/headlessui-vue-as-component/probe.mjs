export async function check(page, side) {
  const root = page.locator('#' + side)
  await root.locator('.menu-button').click()
  await page.waitForTimeout(100)
  const open = await root.locator('.menu-items').count()
  await page.keyboard.press('Escape')
  await page.waitForTimeout(100)
  return {
    open,
    closed: await root.locator('.menu-items').count(),
    focus: await page.evaluate(() => document.activeElement.tagName + ' ' + document.activeElement.className),
  }
}

export const expected = 'breaks'
