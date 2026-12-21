export async function check(page, side) {
  const target = page.locator('#' + side + ' .target')
  const before = await target.textContent()
  await page.locator('#' + side + ' .add').click()
  await page.waitForTimeout(100)
  return { before, after: await target.textContent() }
}

export const expected = 'works'
