export async function check(page, side) {
  await page.waitForTimeout(100)
  return page.locator('#' + side + ' .mounted').textContent()
}

export const expected = 'breaks'
