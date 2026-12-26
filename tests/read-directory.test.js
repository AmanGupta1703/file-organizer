import { createTempDirectory } from './helpers/create-temp-directory.js'

import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'

import { readDirectory } from '../src/read-directory.js'

test('returns an empty array for an empty directory', async (t) => {
  const directory = await createTempDirectory(t)

  const result = await readDirectory(directory)

  assert.deepStrictEqual(result, [])
})

test('returns the filename of a single regular file', async (t) => {
  const directory = await createTempDirectory(t)
  await fs.writeFile(path.join(directory, 'notes.txt'), '')

  const result = await readDirectory(directory)

  assert.deepStrictEqual(result, ['notes.txt'])
})

test('returns all regular filenames', async (t) => {
  const directory = await createTempDirectory(t)
  const files = ['notes.txt', 'resume.pdf', 'wallpaper.png']

  for (const file of files) {
    await fs.writeFile(path.join(directory, file), '')
  }

  const result = await readDirectory(directory)

  assert.deepStrictEqual(result.sort(), files.sort())
})

test('returns an empty array when only directories exist', async (t) => {
  const directory = await createTempDirectory(t)

  await fs.mkdir(path.join(directory, 'Documents'))
  await fs.mkdir(path.join(directory, 'Images'))

  const result = await readDirectory(directory)

  assert.deepStrictEqual(result, [])
})

test('returns only regular files from mixed entries', async (t) => {
  const directory = await createTempDirectory(t)

  await fs.writeFile(path.join(directory, 'notes.txt'), '')
  await fs.writeFile(path.join(directory, 'resume.pdf'), '')
  await fs.mkdir(path.join(directory, 'Documents'))
  await fs.mkdir(path.join(directory, 'Images'))

  const result = await readDirectory(directory)

  assert.deepStrictEqual(result.sort(), ['notes.txt', 'resume.pdf'])
})

test('ignores directories that resemble filenames', async (t) => {
  const directory = await createTempDirectory(t)

  await fs.mkdir(path.join(directory, 'example.txt'))

  const result = await readDirectory(directory)

  assert.deepStrictEqual(result, [])
})

test('ignores symbolic links to directories', async (t) => {
  const directory = await createTempDirectory(t)
  const targetPath = path.join(directory, 'target')
  const linkPath = path.join(directory, 'link')

  await fs.mkdir(targetPath)

  const linkType = process.platform === 'win32' ? 'junction' : 'dir'

  await fs.symlink(targetPath, linkPath, linkType)

  const result = await readDirectory(directory)

  assert.deepStrictEqual(result, [])
})

test('ignores files inside nested directories', async (t) => {
  const directory = await createTempDirectory(t)
  const nestedDirectory = path.join(directory, 'Documents')

  await fs.mkdir(nestedDirectory)
  await fs.writeFile(path.join(nestedDirectory, 'nested.txt'), '')
  await fs.writeFile(path.join(directory, 'root.txt'), '')

  const result = await readDirectory(directory)

  assert.deepStrictEqual(result, ['root.txt'])
})

test('includes hidden dotfiles', async (t) => {
  const directory = await createTempDirectory(t)

  await fs.writeFile(path.join(directory, '.gitignore'), '')
  await fs.writeFile(path.join(directory, '.env'), '')

  const result = await readDirectory(directory)

  assert.deepStrictEqual(result.sort(), ['.env', '.gitignore'])
})

test('includes files without extensions', async (t) => {
  const directory = await createTempDirectory(t)

  await fs.writeFile(path.join(directory, 'LICENSE'), '')
  await fs.writeFile(path.join(directory, 'README'), '')

  const result = await readDirectory(directory)

  assert.deepStrictEqual(result.sort(), ['LICENSE', 'README'])
})

test('preserves filenames containing spaces', async (t) => {
  const directory = await createTempDirectory(t)

  await fs.writeFile(path.join(directory, 'My Resume.pdf'), '')
  await fs.writeFile(path.join(directory, 'My Notes.txt'), '')

  const result = await readDirectory(directory)

  assert.deepStrictEqual(result.sort(), ['My Notes.txt', 'My Resume.pdf'])
})

test('propagates ENOENT for a nonexistent directory', async (t) => {
  const directory = await createTempDirectory(t)
  const missingDirectory = path.join(directory, 'missing')

  await assert.rejects(readDirectory(missingDirectory), {
    code: 'ENOENT',
  })
})
