import { describe, expect, it } from 'vitest'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'

describe('Sumaya documentation enforcement', () => {
  it('requires section banner and @description on all target layers', () => {
    const script = resolve(process.cwd(), 'scripts/ensure-sumaya-docs.mjs')
    const output = execFileSync(process.execPath, [script, '--check'], {
      cwd: process.cwd(),
      encoding: 'utf8'
    })
    expect(output).toContain('OK:')
  })
})
