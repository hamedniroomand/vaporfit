export async function check(page, side) {
  const root = page.locator('#' + side)
  const toggles = await root.locator('.toggle').count()
  if (toggles > 0) await root.locator('.toggle').click()
  await root.locator('.menu-button').click()
  await page.waitForTimeout(100)
  return {
    toggles,
    panel: await root.locator('.panel').allTextContents(),
    items: await root.locator('.menu-item').allTextContents(),
  }
}

export const expected = 'breaks'
