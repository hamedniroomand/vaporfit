// Each component calls useForwardExpose() and passes forwardRef to CollapsibleRoot, as a radix-vue
// wrapper does. The trigger has data-state="open" or "closed".
export async function check(page, side) {
  const trigger = page.locator('#' + side + ' .trigger')
  const rendered = await trigger.count()
  if (rendered === 0) return { rendered, afterClick: null }
  await trigger.click()
  await page.waitForTimeout(100)
  return { rendered, afterClick: await trigger.getAttribute('data-state') }
}

export const expected = 'breaks'
