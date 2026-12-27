import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { syncBuiltinESMExports } from 'node:module'
import path from 'node:path'

import { createDirectories } from '../src/create-directories.js'
import { createTempDirectory } from './helpers/create-temp-directory.js'

async function assertDirectories(directory, expected) {
  const entries = await fs.readdir(directory, { withFileTypes: true })

  assert.deepStrictEqual(
    entries.map((entry) => entry.name).sort(),
    [...expected].sort(),
  )

  for (const entry of entries) {
    assert.ok(entry.isDirectory(), entry.name + ' must be a directory')
  }
}

test('creates nothing for an empty Set', async (t) => {
  const directory = await createTempDirectory(t)

  await createDirectories(directory, new Set())

  await assertDirectories(directory, [])
})

test('creates a single missing directory', async (t) => {
  const directory = await createTempDirectory(t)

  await createDirectories(directory, new Set(['Images']))

  await assertDirectories(directory, ['Images'])
})

test('creates all missing directories', async (t) => {
  const directory = await createTempDirectory(t)

  await createDirectories(directory, new Set(['Documents', 'Images', 'Code']))

  await assertDirectories(directory, ['Documents', 'Images', 'Code'])
})

test('keeps an existing directory in place', async (t) => {
  const directory = await createTempDirectory(t)
  const images = path.join(directory, 'Images')

  await fs.mkdir(images)

  const before = await fs.lstat(images, { bigint: true })

  await createDirectories(directory, new Set(['Images']))

  const after = await fs.lstat(images, { bigint: true })

  assert.ok(after.isDirectory())
  assert.strictEqual(after.ino, before.ino)
})

test('preserves files inside existing directories', async (t) => {
  const directory = await createTempDirectory(t)
  const documents = path.join(directory, 'Documents')
  const notes = path.join(documents, 'notes.txt')

  await fs.mkdir(documents)
  await fs.writeFile(notes, 'Keep this content')

  await createDirectories(directory, new Set(['Documents']))

  assert.strictEqual(await fs.readFile(notes, 'utf8'), 'Keep this content')
})

test('handles a mix of existing and missing directories', async (t) => {
  const directory = await createTempDirectory(t)

  await fs.mkdir(path.join(directory, 'Images'))

  await createDirectories(directory, new Set(['Code', 'Images', 'Audio']))

  await assertDirectories(directory, ['Code', 'Images', 'Audio'])
})

test('rejects a regular file and preserves its contents', async (t) => {
  const directory = await createTempDirectory(t)
  const file = path.join(directory, 'Documents')

  await fs.writeFile(file, 'Original content')

  await assert.rejects(createDirectories(directory, new Set(['Documents'])), {
    message: 'Destination path is not a directory.',
  })

  assert.strictEqual(await fs.readFile(file, 'utf8'), 'Original content')
})

test('rejects a symbolic link to a directory', async (t) => {
  const directory = await createTempDirectory(t)
  const target = path.join(directory, 'target')
  const link = path.join(directory, 'Images')

  await fs.mkdir(target)

  const linkType = process.platform === 'win32' ? 'junction' : 'dir'

  await fs.symlink(target, link, linkType)

  await assert.rejects(createDirectories(directory, new Set(['Images'])), {
    message: 'Symbolic links are not supported.',
  })

  assert.ok((await fs.lstat(link)).isSymbolicLink())
  assert.deepStrictEqual(await fs.readdir(target), [])
})

test('rethrows the original permission error without creating a directory', async (t) => {
  const directory = await createTempDirectory(t)

  const error = Object.assign(new Error('Permission denied'), {
    code: 'EACCES',
  })

  const mocked = t.mock.method(fs, 'lstat', async () => {
    throw error
  })

  try {
    syncBuiltinESMExports()

    await assert.rejects(
      createDirectories(directory, new Set(['Code'])),
      (caught) => caught === error,
    )
  } finally {
    mocked.mock.restore()
    syncBuiltinESMExports()
  }

  await assertDirectories(directory, [])
})

test('running twice preserves the directory structure and contents', async (t) => {
  const directory = await createTempDirectory(t)
  const categories = new Set(['Documents', 'Images'])

  await createDirectories(directory, categories)
  await assertDirectories(directory, ['Documents', 'Images'])

  const notes = path.join(directory, 'Documents', 'notes.txt')

  await fs.writeFile(notes, 'Keep me')

  await createDirectories(directory, new Set(['Documents', 'Images']))

  await assertDirectories(directory, ['Documents', 'Images'])
  assert.strictEqual(await fs.readFile(notes, 'utf8'), 'Keep me')
})
