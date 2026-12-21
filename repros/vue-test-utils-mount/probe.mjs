export async function check(page, side) {
  return page.evaluate(name => window.cases[name](), side)
}

export const expected = 'breaks'
