// Each component wraps two CollapsibleRoot, as a shadcn-vue wrapper does. The first one gets the
// props and the update:open event through useForwardPropsEmits(), the second one gets the props
// through useForwardProps(). App.vue passes default-open and shows the last update:open value.
// A trigger has data-state="open" or "closed".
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
    propsOnly: await root.locator('.props-trigger').getAttribute('data-state'),
  }
}

export const expected = 'breaks'
