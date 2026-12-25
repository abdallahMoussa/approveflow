import { createHmac, timingSafeEqual } from 'node:crypto'

function signatureFor(value: string, secret: string): string {
  return createHmac('sha256', secret).update(value).digest('base64url')
}

/** Returns `value.signature`. The value stays readable, but cannot be changed unnoticed. */
export function signValue(value: string, secret: string): string {
  return `${value}.${signatureFor(value, secret)}`
}

/** Returns the original value, or null when the signature does not match. */
export function readSignedValue(signed: string, secret: string): string | null {
  const separator = signed.lastIndexOf('.')
  if (separator === -1) return null

  const value = signed.slice(0, separator)
  const received = Buffer.from(signed.slice(separator + 1))
  const expected = Buffer.from(signatureFor(value, secret))

  // timingSafeEqual throws when the lengths differ, so compare them first.
  if (received.length !== expected.length) return null
  return timingSafeEqual(received, expected) ? value : null
}
