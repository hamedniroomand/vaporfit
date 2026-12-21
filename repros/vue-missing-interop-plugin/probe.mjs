export async function check(page, side) {
  const button = page.locator('#' + side + ' .add')
  if ((await button.count()) === 0) return { before: null, after: null }
  const before = await button.textContent()
  await button.click()
  await page.waitForTimeout(100)
  return { before, after: await button.textContent() }
}

export const expected = 'breaks'
