import { describe, expect, it } from 'vitest'
import { hashPassword, verifyPassword } from '../../server/utils/password'

describe('password hashing', () => {
  it('hashes and verifies a password', async () => {
    const hash = await hashPassword('Admin123!')
    expect(hash).not.toBe('Admin123!')
    await expect(verifyPassword('Admin123!', hash)).resolves.toBe(true)
    await expect(verifyPassword('wrong', hash)).resolves.toBe(false)
  })
})
