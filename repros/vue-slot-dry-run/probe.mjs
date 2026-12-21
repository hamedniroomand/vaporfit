export async function check(page, side) {
  const setups = await page.locator('#' + side + ' .setups').textContent()
  const shown = await page.locator('#' + side + ' .child').count()
  return { setups, shown }
}

export const expected = 'breaks'
