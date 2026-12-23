export async function check(page, side) {
  const root = page.locator('#' + side)
  await root.locator('.change').click()
  await page.waitForTimeout(50)
  return root.locator('.value').textContent()
}

export const expected = 'breaks'
