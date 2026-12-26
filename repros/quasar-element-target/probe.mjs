// Each component uses 6 composables of Quasar that watch an element: the root element of the
// component (no target), a template ref, and an element of App.vue. App.vue counts the calls of
// each one while the component is mounted and after it is removed.
export async function check(page, side) {
  const root = page.locator('#' + side)
  const calls = async when => Object.keys(JSON.parse(await root.locator('.' + when).textContent())).toSorted()
  // Changes each element, drags a file over it, hides it for a moment, and scrolls the page.
  const act = async () => {
    await page.evaluate(async id => {
      const elements = [...document.querySelectorAll(`#${id} :is(.root, .box, .outside)`)]
      for (const element of elements) {
        element.style.paddingTop = `${(parseInt(element.style.paddingTop) || 0) + 5}px`
        element.dispatchEvent(new DragEvent('dragenter', { cancelable: true }))
        element.dispatchEvent(new DragEvent('dragleave', { cancelable: true }))
        element.hidden = true
      }
      window.scrollBy(0, 5)
      await new Promise(resolve => setTimeout(resolve, 100))
      for (const element of elements) element.hidden = false
    }, side)
    await page.waitForTimeout(200)
  }

  await act()
  await root.locator('.full').click()
  await page.waitForTimeout(100)
  const mounted = await calls('mounted')

  // In the full screen mode, the box is a child of the body.
  const boxesInBody = () => page.locator('body > .box').count()
  const boxesBefore = await boxesInBody()
  await root.locator('.remove').click()
  await act()
  return {
    mounted,
    removed: await calls('removed'),
    boxesLeftInBody: (await boxesInBody()) - boxesBefore,
  }
}

export const expected = 'breaks'
