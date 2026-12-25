// Each component is a custom field in a QForm of App.vue. The field is empty, so its validate()
// function returns false, and the form must emit validation-error in place of submit.
export async function check(page, side) {
  const root = page.locator('#' + side)
  const rendered = await root.locator('.field').count()
  await root.locator('.submit').click()
  await page.waitForTimeout(100)
  return { rendered, result: await root.locator('.result').textContent() }
}

export const expected = 'breaks'
