import path from 'node:path'
import { constants } from 'node:fs'
import { copyFile, unlink } from 'node:fs/promises'

import { generateFilename } from './generate-filename.js'

async function moveFile(
  directory,
  filename,
  category,
  { rename = false } = {},
) {
  let counter = 0

  let destinationFilename = filename

  const sourcePath = path.join(directory, filename)

  while (true) {
    const destinationPath = path.join(directory, category, destinationFilename)

    try {
      await copyFile(sourcePath, destinationPath, constants.COPYFILE_EXCL)
      break
    } catch (error) {
      if (error.code !== 'EEXIST') throw error

      if (!rename) return 'skipped'

      counter++
      destinationFilename = generateFilename(filename, counter)
    }
  }

  await unlink(sourcePath)
  return 'moved'
}

export { moveFile }
