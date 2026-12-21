export async function check(page, side) {
  const button = page.locator('#' + side + ' .add')
  const tag = await button.evaluate(element => element.tagName)
  const before = await button.textContent()
  await button.click()
  await page.waitForTimeout(100)
  const after = await button.textContent()
  return { tag, before: before.trim(), after: after.trim() }
}

export const expected = 'works'
