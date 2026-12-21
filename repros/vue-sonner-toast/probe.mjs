export async function check(page, side) {
  const toasts = page.locator('[data-sonner-toast]', { hasText: 'Saved ' + side })
  const before = await toasts.count()
  await page.locator('#' + side + ' .show').click()
  await page.waitForTimeout(500)
  const after = await toasts.count()
  const text = after > 0 ? (await toasts.first().textContent()).trim() : null
  return { before, after, text: text?.replace(side, 'SIDE') ?? null }
}

export const expected = 'works'
