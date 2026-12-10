import { beforeAll, describe, expect, it } from 'vitest'
import { resolve } from 'node:path'
import { mkdirSync, existsSync, unlinkSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { PERMISSIONS } from '../../server/constants/permissions'

const dbFile = resolve(process.cwd(), 'data/require-permission-test.db')

function resetDbFile() {
  for (const suffix of ['', '-wal', '-shm', '-journal']) {
    const file = `${dbFile}${suffix}`
    if (existsSync(file)) unlinkSync(file)
  }
}

describe('getPermissionsForRole + requirePermission gate', () => {
  beforeAll(() => {
    mkdirSync(resolve(process.cwd(), 'data'), { recursive: true })
    resetDbFile()
    process.env.DATABASE_URL = `file:${dbFile}`
  }, 60_000)

  it('loads seeded role permissions and denies missing keys', async () => {
    const { closeDb, useDb } = await import('../../server/database/client')
    closeDb()
    execSync('npx drizzle-kit push --force', {
      cwd: process.cwd(),
      env: { ...process.env, DATABASE_URL: `file:${dbFile}` },
      stdio: 'pipe'
    })
    closeDb()
    useDb()

    // seed minimal RBAC like scripts/seed
    const schema = await import('../../server/database/schema')
    const { createId } = await import('../../server/utils/id')
    const {
      ALL_PERMISSION_KEYS,
      ROLE_PERMISSION_MAP
    } = await import('../../server/constants/permissions')
    const db = useDb()

    const permissionIds = new Map<string, string>()
    for (const key of ALL_PERMISSION_KEYS) {
      const id = createId()
      permissionIds.set(key, id)
      await db.insert(schema.permissions).values({
        id,
        key,
        descriptionEn: key,
        descriptionAr: key
      })
    }

    for (const [slug, keys] of Object.entries(ROLE_PERMISSION_MAP)) {
      const roleId = createId()
      await db.insert(schema.roles).values({
        id: roleId,
        slug: slug as 'super_admin' | 'admin' | 'customer',
        nameEn: slug,
        nameAr: slug
      })
      for (const key of keys) {
        await db.insert(schema.rolePermissions).values({
          id: createId(),
          roleId,
          permissionId: permissionIds.get(key)!
        })
      }
    }

    const { getPermissionsForRole, assertPermission } = await import('../../server/utils/auth')
    const adminKeys = await getPermissionsForRole('admin')
    expect(adminKeys).toContain(PERMISSIONS.PRODUCTS_MANAGE)
    expect(adminKeys).not.toContain(PERMISSIONS.ROLES_MANAGE)

    const customerKeys = await getPermissionsForRole('customer')
    expect(customerKeys).toEqual([])
    expect(() => assertPermission(customerKeys, PERMISSIONS.ORDERS_MANAGE)).toThrow()
    expect(() => assertPermission(adminKeys, PERMISSIONS.ORDERS_MANAGE)).not.toThrow()
  }, 60_000)
})
