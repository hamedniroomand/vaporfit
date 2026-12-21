export async function check(page, side) {
  return { mounted: await page.locator('#' + side + ' .result').textContent() }
}

export const expected = 'breaks'
