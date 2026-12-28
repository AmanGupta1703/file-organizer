import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { syncBuiltinESMExports } from 'node:module'
import path from 'node:path'

import { moveFile } from '../src/move-file.js'
import { createTempDirectory } from './helpers/create-temp-directory.js'

async function setupMoveTest(
  t,
  filename = 'report.pdf',
  content = 'Hello World',
) {
  const directory = await createTempDirectory(t)
  const category = 'Documents'

  const sourcePath = path.join(directory, filename)
  const destinationDirectory = path.join(directory, category)
  const destinationPath = path.join(destinationDirectory, filename)

  await fs.mkdir(destinationDirectory)
  await fs.writeFile(sourcePath, content)

  return {
    directory,
    category,
    filename,
    sourcePath,
    destinationDirectory,
    destinationPath,
  }
}

test('returns moved when a file is moved successfully', async (t) => {
  const { directory, filename, category } = await setupMoveTest(t)

  const result = await moveFile(directory, filename, category)

  assert.strictEqual(result, 'moved')
})

test('removes the original file after a successful move', async (t) => {
  const { directory, filename, category, sourcePath } = await setupMoveTest(t)

  await moveFile(directory, filename, category)

  await assert.rejects(fs.lstat(sourcePath), {
    code: 'ENOENT',
  })
})

test('preserves file contents after a successful move', async (t) => {
  const { directory, filename, category, destinationPath } =
    await setupMoveTest(t)

  await moveFile(directory, filename, category)

  const content = await fs.readFile(destinationPath, 'utf8')

  assert.strictEqual(content, 'Hello World')
})

test('returns skipped when the destination file already exists', async (t) => {
  const { directory, filename, category, destinationPath } =
    await setupMoveTest(t)

  await fs.writeFile(destinationPath, 'Existing content')

  const result = await moveFile(directory, filename, category)

  assert.strictEqual(result, 'skipped')
})

test('preserves the source file when the destination exists', async (t) => {
  const { directory, filename, category, sourcePath, destinationPath } =
    await setupMoveTest(t)

  await fs.writeFile(destinationPath, 'Existing content')

  await moveFile(directory, filename, category)

  const content = await fs.readFile(sourcePath, 'utf8')

  assert.strictEqual(content, 'Hello World')
})

test('does not overwrite existing destination contents', async (t) => {
  const { directory, filename, category, destinationPath } =
    await setupMoveTest(t)

  await fs.writeFile(destinationPath, 'Existing content')

  await moveFile(directory, filename, category)

  const content = await fs.readFile(destinationPath, 'utf8')

  assert.strictEqual(content, 'Existing content')
})

test('propagates ENOENT when the source file does not exist', async (t) => {
  const { directory, filename, category, sourcePath, destinationPath } =
    await setupMoveTest(t)

  await fs.unlink(sourcePath)

  await assert.rejects(moveFile(directory, filename, category), {
    code: 'ENOENT',
  })

  await assert.rejects(fs.lstat(destinationPath), {
    code: 'ENOENT',
  })
})

test('propagates ENOENT when the destination directory does not exist', async (t) => {
  const { directory, filename, category, sourcePath, destinationDirectory } =
    await setupMoveTest(t)

  await fs.rmdir(destinationDirectory)

  await assert.rejects(moveFile(directory, filename, category), {
    code: 'ENOENT',
  })

  const content = await fs.readFile(sourcePath, 'utf8')

  assert.strictEqual(content, 'Hello World')
})

test('propagates permission errors during copying and preserves the source', async (t) => {
  const { directory, filename, category, sourcePath, destinationPath } =
    await setupMoveTest(t)

  const error = Object.assign(new Error('Permission denied'), {
    code: 'EACCES',
  })

  const mocked = t.mock.method(fs, 'copyFile', async () => {
    throw error
  })

  try {
    syncBuiltinESMExports()

    await assert.rejects(
      moveFile(directory, filename, category),
      (caught) => caught === error,
    )
  } finally {
    mocked.mock.restore()
    syncBuiltinESMExports()
  }

  assert.strictEqual(await fs.readFile(sourcePath, 'utf8'), 'Hello World')

  await assert.rejects(fs.lstat(destinationPath), {
    code: 'ENOENT',
  })
})

test('preserves both files when deletion fails after copying', async (t) => {
  const { directory, filename, category, sourcePath, destinationPath } =
    await setupMoveTest(t)

  const error = Object.assign(new Error('Permission denied'), {
    code: 'EACCES',
  })

  const mocked = t.mock.method(fs, 'unlink', async () => {
    throw error
  })

  try {
    syncBuiltinESMExports()

    await assert.rejects(
      moveFile(directory, filename, category),
      (caught) => caught === error,
    )
  } finally {
    mocked.mock.restore()
    syncBuiltinESMExports()
  }

  const sourceContent = await fs.readFile(sourcePath, 'utf8')
  const destinationContent = await fs.readFile(destinationPath, 'utf8')

  assert.strictEqual(sourceContent, 'Hello World')
  assert.strictEqual(destinationContent, 'Hello World')
})

test('successfully moves files containing spaces in their names', async (t) => {
  const { directory, filename, category, sourcePath, destinationPath } =
    await setupMoveTest(t, 'My Personal Report.pdf')

  const result = await moveFile(directory, filename, category)

  assert.strictEqual(result, 'moved')
  assert.strictEqual(await fs.readFile(destinationPath, 'utf8'), 'Hello World')

  await assert.rejects(fs.lstat(sourcePath), {
    code: 'ENOENT',
  })
})

test('successfully moves an empty file', async (t) => {
  const { directory, filename, category, sourcePath, destinationPath } =
    await setupMoveTest(t, 'empty.txt', '')

  const result = await moveFile(directory, filename, category)

  const metadata = await fs.lstat(destinationPath)

  assert.strictEqual(result, 'moved')
  assert.ok(metadata.isFile())
  assert.strictEqual(metadata.size, 0)

  await assert.rejects(fs.lstat(sourcePath), {
    code: 'ENOENT',
  })
})

test('returns skipped on repeated execution after a partial failure', async (t) => {
  const { directory, filename, category, sourcePath, destinationPath } =
    await setupMoveTest(t)

  const error = Object.assign(new Error('Permission denied'), {
    code: 'EACCES',
  })

  const mocked = t.mock.method(fs, 'unlink', async () => {
    throw error
  })

  try {
    syncBuiltinESMExports()

    await assert.rejects(
      moveFile(directory, filename, category),
      (caught) => caught === error,
    )
  } finally {
    mocked.mock.restore()
    syncBuiltinESMExports()
  }

  const result = await moveFile(directory, filename, category)

  assert.strictEqual(result, 'skipped')
  assert.strictEqual(await fs.readFile(sourcePath, 'utf8'), 'Hello World')
  assert.strictEqual(await fs.readFile(destinationPath, 'utf8'), 'Hello World')
})

test('moves a file without renaming when there is no conflict', async (t) => {
  const { directory, filename, category, sourcePath, destinationPath } =
    await setupMoveTest(t)

  const result = await moveFile(directory, filename, category, {
    rename: true,
  })

  assert.strictEqual(result, 'moved')
  assert.strictEqual(await fs.readFile(destinationPath, 'utf8'), 'Hello World')

  await assert.rejects(fs.lstat(sourcePath), {
    code: 'ENOENT',
  })
})

test('generates an alternative filename when a single conflict exists', async (t) => {
  const {
    directory,
    filename,
    category,
    sourcePath,
    destinationDirectory,
    destinationPath,
  } = await setupMoveTest(t)

  await fs.writeFile(destinationPath, 'Existing content')

  const result = await moveFile(directory, filename, category, {
    rename: true,
  })

  const renamedPath = path.join(destinationDirectory, 'report (1).pdf')

  assert.strictEqual(result, 'moved')
  assert.strictEqual(await fs.readFile(renamedPath, 'utf8'), 'Hello World')
  assert.strictEqual(
    await fs.readFile(destinationPath, 'utf8'),
    'Existing content',
  )

  await assert.rejects(fs.lstat(sourcePath), {
    code: 'ENOENT',
  })
})

test('handles multiple consecutive naming conflicts', async (t) => {
  const {
    directory,
    filename,
    category,
    destinationDirectory,
    destinationPath,
  } = await setupMoveTest(t)

  await fs.writeFile(destinationPath, 'Original report')
  await fs.writeFile(
    path.join(destinationDirectory, 'report (1).pdf'),
    'First report',
  )
  await fs.writeFile(
    path.join(destinationDirectory, 'report (2).pdf'),
    'Second report',
  )

  const result = await moveFile(directory, filename, category, {
    rename: true,
  })

  const renamedPath = path.join(destinationDirectory, 'report (3).pdf')

  assert.strictEqual(result, 'moved')
  assert.strictEqual(await fs.readFile(renamedPath, 'utf8'), 'Hello World')

  const files = await fs.readdir(destinationDirectory)

  assert.strictEqual(files.length, 4)
})

test('preserves the contents of all existing conflicting files', async (t) => {
  const {
    directory,
    filename,
    category,
    destinationDirectory,
    destinationPath,
  } = await setupMoveTest(t)

  const firstPath = path.join(destinationDirectory, 'report (1).pdf')
  const secondPath = path.join(destinationDirectory, 'report (2).pdf')

  await fs.writeFile(destinationPath, 'Original content')
  await fs.writeFile(firstPath, 'First content')
  await fs.writeFile(secondPath, 'Second content')

  const result = await moveFile(directory, filename, category, {
    rename: true,
  })

  const renamedPath = path.join(destinationDirectory, 'report (3).pdf')

  assert.strictEqual(result, 'moved')

  assert.strictEqual(
    await fs.readFile(destinationPath, 'utf8'),
    'Original content',
  )

  assert.strictEqual(await fs.readFile(firstPath, 'utf8'), 'First content')
  assert.strictEqual(await fs.readFile(secondPath, 'utf8'), 'Second content')
  assert.strictEqual(await fs.readFile(renamedPath, 'utf8'), 'Hello World')
})

test('preserves extension casing when renaming files', async (t) => {
  const {
    directory,
    filename,
    category,
    destinationDirectory,
    destinationPath,
  } = await setupMoveTest(t, 'REPORT.PDF')

  await fs.writeFile(destinationPath, 'Existing content')

  const result = await moveFile(directory, filename, category, {
    rename: true,
  })

  const files = await fs.readdir(destinationDirectory)

  assert.strictEqual(result, 'moved')
  assert.ok(files.includes('REPORT (1).PDF'))
})

test('correctly renames extensionless files', async (t) => {
  const {
    directory,
    filename,
    category,
    destinationDirectory,
    destinationPath,
  } = await setupMoveTest(t, 'README')

  await fs.writeFile(destinationPath, 'Existing content')

  const result = await moveFile(directory, filename, category, {
    rename: true,
  })

  const renamedPath = path.join(destinationDirectory, 'README (1)')

  assert.strictEqual(result, 'moved')
  assert.strictEqual(await fs.readFile(renamedPath, 'utf8'), 'Hello World')
  assert.strictEqual(
    await fs.readFile(destinationPath, 'utf8'),
    'Existing content',
  )
})

test('correctly renames hidden files', async (t) => {
  const {
    directory,
    filename,
    category,
    destinationDirectory,
    destinationPath,
  } = await setupMoveTest(t, '.gitignore')

  await fs.writeFile(destinationPath, 'Existing content')

  const result = await moveFile(directory, filename, category, {
    rename: true,
  })

  const renamedPath = path.join(destinationDirectory, '.gitignore (1)')

  assert.strictEqual(result, 'moved')
  assert.strictEqual(await fs.readFile(renamedPath, 'utf8'), 'Hello World')
  assert.strictEqual(
    await fs.readFile(destinationPath, 'utf8'),
    'Existing content',
  )
})

test('uses the first available counter when a numbering gap exists', async (t) => {
  const {
    directory,
    filename,
    category,
    destinationDirectory,
    destinationPath,
  } = await setupMoveTest(t)

  await fs.writeFile(destinationPath, 'Original report')
  await fs.writeFile(
    path.join(destinationDirectory, 'report (1).pdf'),
    'First report',
  )
  await fs.writeFile(
    path.join(destinationDirectory, 'report (3).pdf'),
    'Third report',
  )

  const result = await moveFile(directory, filename, category, {
    rename: true,
  })

  const renamedPath = path.join(destinationDirectory, 'report (2).pdf')

  assert.strictEqual(result, 'moved')
  assert.strictEqual(await fs.readFile(renamedPath, 'utf8'), 'Hello World')

  const files = await fs.readdir(destinationDirectory)

  assert.deepStrictEqual(files.sort(), [
    'report (1).pdf',
    'report (2).pdf',
    'report (3).pdf',
    'report.pdf',
  ])
})

test('propagates unexpected filesystem errors during retry attempts', async (t) => {
  const {
    directory,
    filename,
    category,
    sourcePath,
    destinationDirectory,
    destinationPath,
  } = await setupMoveTest(t)

  await fs.writeFile(destinationPath, 'Existing content')

  const error = Object.assign(new Error('Permission denied'), {
    code: 'EACCES',
  })

  const originalCopyFile = fs.copyFile

  let attempts = 0

  const mocked = t.mock.method(fs, 'copyFile', async (...args) => {
    attempts++

    if (attempts === 1) {
      return originalCopyFile(...args)
    }

    throw error
  })

  try {
    syncBuiltinESMExports()

    await assert.rejects(
      moveFile(directory, filename, category, { rename: true }),
      (caught) => caught === error,
    )
  } finally {
    mocked.mock.restore()
    syncBuiltinESMExports()
  }

  assert.strictEqual(attempts, 2)

  assert.strictEqual(await fs.readFile(sourcePath, 'utf8'), 'Hello World')

  assert.strictEqual(
    await fs.readFile(destinationPath, 'utf8'),
    'Existing content',
  )

  const renamedPath = path.join(destinationDirectory, 'report (1).pdf')

  await assert.rejects(fs.lstat(renamedPath), {
    code: 'ENOENT',
  })
})
