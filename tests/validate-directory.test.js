import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'

import { validateDirectory } from '../src/validate-directory.js'

async function createTempDirectory(t, parent = os.tmpdir()) {
  const directory = await fs.mkdtemp(path.join(parent, 'file-organizer-'))

  t.after(async () => {
    await fs.rm(directory, { recursive: true, force: true })
  })

  return directory
}

test('rejects an undefined directory', async () => {
  await assert.rejects(validateDirectory(undefined), {
    message: 'A directory path is required.',
  })
})

test('rejects a null directory', async () => {
  await assert.rejects(validateDirectory(null), {
    message: 'A directory path is required.',
  })
})

test('rejects a numeric directory', async () => {
  await assert.rejects(validateDirectory(123), {
    message: 'A directory path is required.',
  })
})

test('rejects an object as a directory', async () => {
  await assert.rejects(validateDirectory({}), {
    message: 'A directory path is required.',
  })
})

test('rejects an empty directory string', async () => {
  await assert.rejects(validateDirectory(''), {
    message: 'A directory path is required.',
  })
})

test('rejects a whitespace-only directory string', async () => {
  await assert.rejects(validateDirectory('   \t\n'), {
    message: 'A directory path is required.',
  })
})

test('rejects a nonexistent directory', async (t) => {
  const directory = await createTempDirectory(t)
  const missingDirectory = path.join(directory, 'missing')

  await assert.rejects(validateDirectory(missingDirectory), {
    message: 'Directory does not exist.',
  })
})

test('rejects a regular file', async (t) => {
  const directory = await createTempDirectory(t)
  const filePath = path.join(directory, 'example.txt')

  await fs.writeFile(filePath, 'Hello World')

  await assert.rejects(validateDirectory(filePath), {
    message: 'The specified path is not a directory.',
  })
})

test('rejects a symbolic link to a directory', async (t) => {
  const directory = await createTempDirectory(t)
  const targetPath = path.join(directory, 'target')
  const linkPath = path.join(directory, 'link')

  await fs.mkdir(targetPath)

  const linkType = process.platform === 'win32' ? 'junction' : 'dir'

  await fs.symlink(targetPath, linkPath, linkType)

  await assert.rejects(validateDirectory(linkPath), {
    message: 'Symbolic links are not supported.',
  })
})

test('returns the absolute path of a valid directory', async (t) => {
  const directory = await createTempDirectory(t)

  const result = await validateDirectory(directory)

  assert.strictEqual(result, path.resolve(directory))
  assert.ok(path.isAbsolute(result))
})

test('resolves a relative directory to an absolute path', async (t) => {
  const directory = await createTempDirectory(t, process.cwd())
  const relativePath = path.relative(process.cwd(), directory)

  const result = await validateDirectory(relativePath)

  assert.strictEqual(result, directory)
  assert.ok(path.isAbsolute(result))
})

test('preserves directory paths containing spaces', async (t) => {
  const directory = await createTempDirectory(t)
  const directoryWithSpaces = path.join(directory, 'My Downloads')

  await fs.mkdir(directoryWithSpaces)

  const result = await validateDirectory(directoryWithSpaces)

  assert.strictEqual(result, directoryWithSpaces)
})

test('rethrows unexpected filesystem errors', async (t) => {
  const error = Object.assign(new Error('Permission denied'), {
    code: 'EACCES',
  })

  t.mock.method(fs, 'lstat', async () => {
    throw error
  })

  await assert.rejects(validateDirectory('./Downloads'), (err) => {
    assert.strictEqual(err, error)
    return true
  })
})
