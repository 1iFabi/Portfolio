import { storage } from './storage'

test('guarda y lee valores', () => {
  storage.set('x', '1')
  expect(storage.get('x')).toBe('1')
})

test('no lanza si localStorage falla', () => {
  const get = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked') })
  const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked') })
  expect(storage.get('x')).toBeNull()
  expect(() => storage.set('x', '1')).not.toThrow()
  get.mockRestore()
  set.mockRestore()
})
