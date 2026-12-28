import path from 'node:path'

/**
 * Generates a filename by appending a counter before the file extension.
 *
 * @param {string} filename - The original filename.
 * @param {number} counter - A positive integer to append to the filename.
 * @returns {string} The generated filename with the counter appended before the extension.
 *
 * @example
 * generateFilename('document.pdf', 1) // 'document (1).pdf'
 * generateFilename('image.png', 2) // 'image (2).png'
 */
function generateFilename(filename, counter) {
  const { name, ext } = path.parse(filename)

  return `${name} (${counter})${ext}`
}

export { generateFilename }
