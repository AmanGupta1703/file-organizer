import { readdir } from 'node:fs/promises'

async function readDirectory(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = []

  for (const entry of entries) if (entry.isFile()) files.push(entry.name)

  return files
}

export { readDirectory }
