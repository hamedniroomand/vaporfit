export async function check(page, side) {
  const button = page.locator('#' + side + ' .add')
  const before = await button.textContent()
  await button.click()
  await page.waitForTimeout(100)
  const after = await button.textContent()
  return { before: before.trim(), after: after.trim() }
}

export const expected = 'works'
