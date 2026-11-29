import { content, type Localized } from './content'

function collectLocalized(node: unknown, out: Localized[] = []): Localized[] {
  if (node && typeof node === 'object') {
    const keys = Object.keys(node)
    if (keys.length === 2 && keys.includes('en') && keys.includes('es')) out.push(node as Localized)
    else for (const v of Object.values(node)) collectLocalized(v, out)
  }
  return out
}

test('todo Localized tiene en y es no vacíos', () => {
  const all = collectLocalized(content)
  expect(all.length).toBeGreaterThan(20)
  for (const l of all) {
    expect(l.en.trim()).not.toBe('')
    expect(l.es.trim()).not.toBe('')
  }
})

test('no hay teléfonos en el contenido', () => {
  expect(JSON.stringify(content)).not.toMatch(/\+?56\s?9|\d{4}\s?\d{4}/)
})

test('cards en orden: projects = [genomia, kine, mandarine], experience = [sonda, teaching, starbucks]', () => {
  expect(content.cards.map((c) => c.id)).toEqual(['projects', 'experience', 'ddnet'])
  expect(content.cards.filter((c) => !c.secret).map((c) => c.id)).toEqual(['projects', 'experience'])
  expect(content.cards[0].saves.map((s) => s.id)).toEqual(['genomia', 'kine', 'mandarine'])
  expect(content.cards[1].saves.map((s) => s.id)).toEqual(['sonda', 'teaching', 'starbucks'])
})

test('contacto público: correo, GitHub, LinkedIn y CV', () => {
  expect(content.profile.github).toBe('https://github.com/1iFabi')
  expect(content.profile.linkedin).toBe('https://www.linkedin.com/in/fabian-ayala-c/')
  expect(content.profile.cvUrl).toBe('/cv.pdf')
  expect(content.profile.email).toMatch(/@/)
})

test('Kine Carrasco usa su propio logo (la persona corriendo) como ícono', () => {
  expect(content.cards[0].saves.find((s) => s.id === 'kine')?.icon).toBe('runner')
})
