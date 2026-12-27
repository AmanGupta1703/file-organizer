import { test } from 'node:test'
import assert from 'node:assert/strict'

import { getRequiredCategories } from '../src/get-required-categories.js'

const cases = [
  {
    name: 'returns an empty Set for an empty array',
    files: [],
    expected: [],
  },
  {
    name: 'returns one category for a single file',
    files: ['resume.pdf'],
    expected: ['Documents'],
  },
  {
    name: 'deduplicates files in the same category',
    files: ['resume.pdf', 'notes.txt', 'report.docx'],
    expected: ['Documents'],
  },
  {
    name: 'returns each required category once',
    files: ['a.png', 'b.pdf', 'c.jpg', 'd.js', 'e.txt'],
    expected: ['Images', 'Documents', 'Code'],
  },
  {
    name: 'groups unknown extensions and extensionless files under Others',
    files: ['data.xyz', 'README', 'file.unknown', 'photo.jpg'],
    expected: ['Others', 'Images'],
  },
  {
    name: 'handles mixed-case extensions without duplicate categories',
    files: ['photo.PnG', 'image.png', 'song.MP3'],
    expected: ['Images', 'Audio'],
  },
  {
    name: 'includes all seven categories when required',
    files: ['a.pdf', 'b.png', 'c.mp4', 'd.mp3', 'e.zip', 'f.js', 'README'],
    expected: [
      'Documents',
      'Images',
      'Videos',
      'Audio',
      'Archives',
      'Code',
      'Others',
    ],
  },
]

for (const { name, files, expected } of cases) {
  test(name, () => {
    const result = getRequiredCategories(files)

    assert.deepStrictEqual(result, new Set(expected))
  })
}
