export async function check(page, side) {
  return { text: await page.locator('#' + side + ' .result').textContent() }
}

export const expected = 'breaks'
