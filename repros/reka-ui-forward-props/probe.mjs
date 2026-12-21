// Each component wraps CollapsibleRoot and forwards its props and its update:open event with
// useForwardPropsEmits(), as a shadcn-vue wrapper does. App.vue passes default-open and shows the
// last update:open value. The trigger has data-state="open" or "closed".
export async function check(page, side) {
  const root = page.locator('#' + side)
  const trigger = root.locator('.trigger')
  const afterMount = await trigger.getAttribute('data-state')
  await trigger.click()
  await page.waitForTimeout(100)
  return {
    afterMount,
    afterClick: await trigger.getAttribute('data-state'),
    emitted: await root.locator('.emitted').textContent(),
  }
}

export const expected = 'breaks'
