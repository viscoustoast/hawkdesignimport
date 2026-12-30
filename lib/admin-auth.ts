import { timingSafeEqual } from 'node:crypto'

export function hasValidAdminKey(request: Request) {
  const expected = process.env.ADMIN_EDIT_KEY
  const authorization = request.headers.get('authorization') ?? ''
  const provided = authorization.match(/^Bearer\s+(.+)$/i)?.[1] ?? ''

  if (!expected || !provided) return false

  const expectedBytes = Buffer.from(expected)
  const providedBytes = Buffer.from(provided)
  return expectedBytes.length === providedBytes.length && timingSafeEqual(expectedBytes, providedBytes)
}
