export async function check(page, side) {
  const scroller = page.locator('#' + side + ' .scroller')
  const rows = page.locator('#' + side + ' .row')
  const before = { count: await rows.count(), first: (await rows.first().textContent())?.trim() }
  await scroller.evaluate(element => element.scrollTo(0, 10000))
  await page.waitForTimeout(200)
  const after = { count: await rows.count(), first: (await rows.first().textContent())?.trim() }
  return { before, after }
}

export const expected = 'works'
