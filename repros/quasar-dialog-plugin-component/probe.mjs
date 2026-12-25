// App.vue opens each component with the Dialog plugin of Quasar, and shows the value that the
// dialog gives to onOk(). QDialog renders in the body, and only one dialog is open at a time.
export async function check(page, side) {
  const root = page.locator('#' + side)
  await root.locator('.open').click()
  await page.waitForTimeout(500)
  const opened = await page.locator('.card').count()
  if (opened > 0) {
    await page.locator('.card .ok').click()
    await page.waitForTimeout(500)
  }
  return { opened, result: await root.locator('.result').textContent() }
}

export const expected = 'breaks'
