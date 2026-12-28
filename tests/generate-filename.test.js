import { test, describe } from 'node:test'
import assert from 'node:assert/strict'

import { generateFilename } from '../src/generate-filename.js'

const testCases = [
  {
    name: 'generates an alternative filename for a standard file',
    filename: 'resume.pdf',
    counter: 1,
    expected: 'resume (1).pdf',
  },
  {
    name: 'preserves uppercase extensions',
    filename: 'wallpaper.PNG',
    counter: 1,
    expected: 'wallpaper (1).PNG',
  },
  {
    name: 'appends the counter before the final extension',
    filename: 'archive.tar.gz',
    counter: 2,
    expected: 'archive.tar (2).gz',
  },
  {
    name: 'handles extensionless filenames',
    filename: 'README',
    counter: 1,
    expected: 'README (1)',
  },
  {
    name: 'handles hidden files',
    filename: '.gitignore',
    counter: 1,
    expected: '.gitignore (1)',
  },
  {
    name: 'preserves spaces in filenames',
    filename: 'My Personal Report.pdf',
    counter: 3,
    expected: 'My Personal Report (3).pdf',
  },
  {
    name: 'supports multi-digit counters',
    filename: 'report.pdf',
    counter: 125,
    expected: 'report (125).pdf',
  },
  {
    name: 'preserves existing parentheses in filenames',
    filename: 'report (1).pdf',
    counter: 2,
    expected: 'report (1) (2).pdf',
  },
]

describe('generateFilename', () => {
  for (const { name, filename, counter, expected } of testCases) {
    test(name, () => {
      const result = generateFilename(filename, counter)

      assert.strictEqual(result, expected)
    })
  }
})
