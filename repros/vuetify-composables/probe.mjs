export async function check(page, side) {
  const root = page.locator('#' + side)
  const read = name => root.locator('.' + name).textContent()
  await page.setViewportSize({ width: 1400, height: 720 })
  await page.waitForTimeout(100)
  const wide = await read('mobile')
  await page.setViewportSize({ width: 600, height: 720 })
  await root.locator('.set-locale').click()
  const before = Number(await read('presses'))
  await page.keyboard.press('x')
  await page.waitForTimeout(100)
  return {
    mobile: [wide, await read('mobile')],
    locale: await read('locale'),
    rtl: await read('rtl'),
    year: await read('year'),
    presses: Number(await read('presses')) - before,
  }
}

export const expected = 'works'
