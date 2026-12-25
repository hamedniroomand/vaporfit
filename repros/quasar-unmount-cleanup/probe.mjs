// Each component uses 14 composables of Quasar that start something: a timer, a listener, a
// connection, a worker, an object URL or a file picker. App.vue counts the calls of each one while
// the component is mounted and after it is removed.
export async function check(page, side) {
  const root = page.locator('#' + side)
  const calls = async when => Object.keys(JSON.parse(await root.locator('.' + when).textContent())).toSorted()
  const act = async () => {
    await page.keyboard.press('k')
    await page.mouse.move(5, 5)
    await page.mouse.move(15, 15)
    await page.waitForTimeout(500)
  }

  await act()
  const url = await root.locator('.url').getAttribute('href')
  const objectUrl = () =>
    page.evaluate(
      href =>
        fetch(href).then(
          () => 'live',
          () => 'revoked',
        ),
      url,
    )
  // With a listener, Chrome leaves the file picker open and shows no dialog.
  page.on('filechooser', () => {})
  await root.locator('.pick').click()
  const picker = () => root.locator('.picker').textContent()
  const mounted = { calls: await calls('mounted'), objectUrl: await objectUrl(), picker: await picker() }

  await root.locator('.remove').click()
  await act()
  const removed = { calls: await calls('removed'), objectUrl: await objectUrl(), picker: await picker() }
  return { mounted, removed }
}

export const expected = 'breaks'
