export async function check(page, side) {
  const content = page.locator('#' + side + ' .content')
  const editable = await content.locator('[contenteditable=true]').count()
  const before = await content.locator('.ProseMirror').innerHTML()
  await page.locator('#' + side + ' .bold').click()
  await page.waitForTimeout(200)
  const after = await content.locator('.ProseMirror').innerHTML()
  return { editable, before, after }
}

export const expected = 'works'
