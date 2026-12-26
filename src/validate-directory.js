import path from 'node:path'
import fs from 'node:fs/promises'

async function validateDirectory(directory) {
  if (typeof directory !== 'string' || !directory.trim()) {
    throw new Error('A directory path is required.')
  }

  const absoluteDirectoryPath = path.resolve(directory)

  try {
    const directoryMetadata = await fs.lstat(absoluteDirectoryPath)

    if (directoryMetadata.isSymbolicLink()) {
      throw new Error('Symbolic links are not supported.')
    }

    if (!directoryMetadata.isDirectory()) {
      throw new Error('The specified path is not a directory.')
    }
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error('Directory does not exist.')
    }

    throw error
  }

  return absoluteDirectoryPath
}

export { validateDirectory }
