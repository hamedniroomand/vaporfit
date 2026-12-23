// One component calls useForm and each composable that looks for a form. Each key of the result
// shows what the composables of one kind find.
export async function check(page, side) {
  const root = page.locator('#' + side)
  const json = async selector => JSON.parse(await root.locator(selector).textContent())
  const click = async (selector, wait = 100) => {
    await root.locator(selector).click()
    await page.waitForTimeout(wait)
  }
  await page.waitForTimeout(100)

  // The composables that read the form, before and after the form changes.
  const read = { before: await json('.read') }
  await click('.change')
  read.after = await json('.read')

  // The composables that follow a submit: during a slow validation, and after it.
  await click('.slow', 50)
  const submit = { during: await json('.busy') }
  await page.waitForTimeout(500)
  submit.after = await json('.busy')

  // The composables that change the form: the state of the form after each one.
  const set = {}
  const names = ['useSetFieldValue', 'useSetFieldError', 'useSetFieldTouched']
  names.push('useSetFormValues', 'useSetFormErrors', 'useSetFormTouched')
  for (const name of names) {
    await click('.' + name)
    set[name] = await json('.state')
  }

  // The composables that run the form.
  await click('.run', 300)
  return { read, submit, set, run: await json('.results') }
}

export const expected = 'breaks'
