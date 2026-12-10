import { describe, expect, it } from 'vitest'
import { hashUserPassword, verifyUserPassword } from '../../server/utils/passwordHash'

describe('password hashing', () => {
  it('hashes and verifies a password', async () => {
    const hash = await hashUserPassword('Admin123!')
    expect(hash).not.toBe('Admin123!')
    await expect(verifyUserPassword('Admin123!', hash)).resolves.toBe(true)
    await expect(verifyUserPassword('wrong', hash)).resolves.toBe(false)
  })
})
