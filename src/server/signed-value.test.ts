/** @jest-environment node */
import { readSignedValue, signValue } from './signed-value'

const SECRET = 'a-test-secret-that-is-long-enough-to-use'

describe('signed values', () => {
  it('reads back a value it signed', () => {
    expect(readSignedValue(signValue('user-maya', SECRET), SECRET)).toBe('user-maya')
  })

  it('keeps dots that belong to the value', () => {
    expect(readSignedValue(signValue('a.b.c', SECRET), SECRET)).toBe('a.b.c')
  })

  it('rejects a changed value', () => {
    const signature = signValue('user-maya', SECRET).split('.')[1]
    expect(readSignedValue(`user-ines.${signature}`, SECRET)).toBeNull()
  })

  it('rejects a value signed with another secret', () => {
    expect(readSignedValue(signValue('user-maya', 'other'), SECRET)).toBeNull()
  })

  it.each(['', 'user-maya', 'user-maya.', 'user-maya.short'])(
    'rejects the malformed value "%s"',
    (value) => {
      expect(readSignedValue(value, SECRET)).toBeNull()
    },
  )
})
