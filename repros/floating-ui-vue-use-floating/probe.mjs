export async function check(page, side) {
  const reference = page.locator('#' + side + ' .reference')
  await reference.click()
  await page.waitForTimeout(200)
  const floating = page.locator('#' + side + ' .floating')
  if ((await floating.count()) === 0) return { shown: false }
  const box = await reference.boundingBox()
  const panel = await floating.boundingBox()
  return {
    shown: true,
    text: (await floating.textContent()).trim(),
    position: await floating.evaluate(element => element.style.position),
    belowReference: Math.round(panel.y - (box.y + box.height)),
    alignedLeft: Math.round(panel.x - box.x),
  }
}

export const expected = 'works'
