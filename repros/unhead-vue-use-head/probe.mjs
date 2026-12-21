// useHead() in each component adds <meta name="probe-<side>">. The click changes its content.
function metaContent(page, side) {
  return page.evaluate(
    name => document.head.querySelector(`meta[name="${name}"]`)?.getAttribute('content') ?? null,
    `probe-${side}`,
  )
}

export async function check(page, side) {
  const mounted = await metaContent(page, side)
  await page.locator(`#${side} .change`).click()
  await page.waitForTimeout(100)
  return { mounted, changed: await metaContent(page, side) }
}

export const expected = 'works'
