import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'

async function createTempDirectory(t, parent = os.tmpdir()) {
  const directory = await fs.mkdtemp(path.join(parent, 'file-organizer-'))

  t.after(async () => {
    await fs.rm(directory, { recursive: true, force: true })
  })

  return directory
}

export { createTempDirectory }
