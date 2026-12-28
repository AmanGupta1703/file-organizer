import path from 'node:path'
import { constants } from 'node:fs'
import { copyFile, unlink } from 'node:fs/promises'

async function moveFile(directory, filename, category) {
  const sourcePath = path.join(directory, filename)
  const destinationPath = path.join(directory, category, filename)

  try {
    await copyFile(sourcePath, destinationPath, constants.COPYFILE_EXCL)
  } catch (error) {
    if (error.code === 'EEXIST') return 'skipped'
    throw error
  }

  await unlink(sourcePath)
  return 'moved'
}

export { moveFile }
