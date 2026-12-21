export async function check(page, side) {
  const root = page.locator('#' + side)
  await root.locator('.submit').click()
  await page.waitForTimeout(300)
  const empty = await root.locator('.error').allTextContents()
  await root.locator('.email').fill('a@b.c')
  await root.locator('.submit').click()
  await page.waitForTimeout(300)
  return { empty, filled: await root.locator('.error').allTextContents() }
}

export const expected = 'works'
