import path from 'node:path'
import { lstat, mkdir } from 'node:fs/promises'

async function createDirectories(directory, categories) {
  for (const category of categories) {
    const destinationPath = path.join(directory, category)

    try {
      const metadata = await lstat(destinationPath)

      if (metadata.isSymbolicLink()) {
        throw new Error('Symbolic links are not supported.')
      }

      if (!metadata.isDirectory()) {
        throw new Error('Destination path is not a directory.')
      }
    } catch (error) {
      if (error.code === 'ENOENT') await mkdir(destinationPath)
      else throw error
    }
  }
}

console.log(
  createDirectories(
    'D:\\00-Downloads\\00-Sample',
    new Set(['Documents', 'Images', 'Code']),
  ),
)

export { createDirectories }
