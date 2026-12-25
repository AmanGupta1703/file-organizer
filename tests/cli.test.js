import { test } from 'node:test'
import assert from 'node:assert/strict'

import { parseCliArgs } from '../src/cli.js'

test('returns the directory with dryRun disabled by default', () => {
  const args = ['./Downloads']

  const result = parseCliArgs(args)

  assert.deepStrictEqual(result, {
    directory: './Downloads',
    dryRun: false,
  })
})

test('enables dryRun when --dry-run is provided', () => {
  const args = ['./Downloads', '--dry-run']

  const result = parseCliArgs(args)

  assert.deepStrictEqual(result, {
    directory: './Downloads',
    dryRun: true,
  })
})

test('enables dryRun when the -d shorthand is provided', () => {
  const args = ['./Downloads', '-d']

  const result = parseCliArgs(args)

  assert.deepStrictEqual(result, {
    directory: './Downloads',
    dryRun: true,
  })
})

test('correctly parses flags before the directory', () => {
  const args = ['--dry-run', './Downloads']

  const result = parseCliArgs(args)

  assert.deepStrictEqual(result, {
    directory: './Downloads',
    dryRun: true,
  })
})

test('returns an undefined directory when no arguments are provided', () => {
  const args = []

  const result = parseCliArgs(args)

  assert.deepStrictEqual(result, {
    directory: undefined,
    dryRun: false,
  })
})

test('throws an error when an unknown option is provided', () => {
  const args = ['./Downloads', '--unknown']

  assert.throws(() => parseCliArgs(args), {
    code: 'ERR_PARSE_ARGS_UNKNOWN_OPTION',
  })
})

test('preserves directory paths containing spaces', () => {
  const args = ['./My Downloads']

  const result = parseCliArgs(args)

  assert.deepStrictEqual(result, {
    directory: './My Downloads',
    dryRun: false,
  })
})

test('throws an error when multiple directories are provided', () => {
  const args = ['./Downloads', './Documents']

  assert.throws(() => parseCliArgs(args), {
    message: 'Only one directory can be specified.',
  })
})
