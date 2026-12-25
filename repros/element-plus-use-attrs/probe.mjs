// Each component is a wrapper of ElInput that passes on the attributes and the listeners of its
// parent with useAttrs() of Element Plus. App.vue passes a placeholder and an input listener, and
// shows the last value of the listener.
export async function check(page, side) {
  const root = page.locator('#' + side)
  const input = root.locator('input')
  const placeholder = await input.getAttribute('placeholder')
  await input.fill('Ada')
  return { placeholder, typed: await root.locator('.typed').textContent() }
}

export const expected = 'breaks'
