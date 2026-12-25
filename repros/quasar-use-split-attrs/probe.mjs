// Each component puts the attributes and the listeners of its parent on an inner button with
// useSplitAttrs(). App.vue passes a title and a click listener, and shows the number of clicks.
export async function check(page, side) {
  const root = page.locator('#' + side)
  const button = root.locator('.btn')
  const rendered = await button.count()
  const title = rendered === 0 ? null : await button.getAttribute('title')
  if (rendered > 0) await button.click()
  return { rendered, title, clicks: await root.locator('.clicks').textContent() }
}

export const expected = 'breaks'
