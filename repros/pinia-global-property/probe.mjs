export async function check(page, side) {
  return page.locator('#' + side).locator('.global').textContent()
}

export const expected = 'breaks'
