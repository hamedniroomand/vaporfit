export async function check(page, side) {
  const results = page.locator('#' + side + ' .result')
  const before = await results.allTextContents()
  await page.locator('#' + side + ' .query').fill('apr')
  await page.waitForTimeout(200)
  return { before, after: await results.allTextContents() }
}

export const expected = 'works'
