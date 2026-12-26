import { test, describe } from 'node:test'
import assert from 'node:assert/strict'

import { classifyFile } from '../src/classify-file.js'

const testCases = [
  // Documents
  ['resume.pdf', 'Documents'],
  ['report.doc', 'Documents'],
  ['assignment.docx', 'Documents'],
  ['notes.txt', 'Documents'],
  ['budget.xlsx', 'Documents'],
  ['presentation.pptx', 'Documents'],

  // Images
  ['photo.jpg', 'Images'],
  ['portrait.jpeg', 'Images'],
  ['wallpaper.png', 'Images'],
  ['animation.gif', 'Images'],
  ['logo.svg', 'Images'],
  ['thumbnail.webp', 'Images'],

  // Videos
  ['movie.mp4', 'Videos'],
  ['episode.mkv', 'Videos'],
  ['recording.avi', 'Videos'],
  ['clip.mov', 'Videos'],
  ['video.webm', 'Videos'],

  // Audio
  ['song.mp3', 'Audio'],
  ['recording.wav', 'Audio'],
  ['music.flac', 'Audio'],
  ['audio.aac', 'Audio'],
  ['sound.ogg', 'Audio'],

  // Archives
  ['project.zip', 'Archives'],
  ['backup.rar', 'Archives'],
  ['compressed.7z', 'Archives'],
  ['source.tar', 'Archives'],
  ['data.gz', 'Archives'],

  // Code
  ['index.js', 'Code'],
  ['server.ts', 'Code'],
  ['script.py', 'Code'],
  ['main.c', 'Code'],
  ['program.cpp', 'Code'],
  ['Application.java', 'Code'],
  ['index.html', 'Code'],
  ['styles.css', 'Code'],
]

describe('classifyFile - supported extensions', () => {
  for (const [filename, expectedCategory] of testCases) {
    test(`classifies ${filename} as ${expectedCategory}`, () => {
      const result = classifyFile(filename)

      assert.strictEqual(result, expectedCategory)
    })
  }
})

describe('classifyFile - edge cases', () => {
  test('classifies uppercase extensions correctly', () => {
    const result = classifyFile('wallpaper.PNG')

    assert.strictEqual(result, 'Images')
  })

  test('classifies mixed-case extensions correctly', () => {
    const result = classifyFile('resume.PdF')

    assert.strictEqual(result, 'Documents')
  })

  test('returns Others for unknown extensions', () => {
    const result = classifyFile('unknown.xyz')

    assert.strictEqual(result, 'Others')
  })

  test('returns Others for extensionless filenames', () => {
    const result = classifyFile('README')

    assert.strictEqual(result, 'Others')
  })

  test('returns Others for hidden files without extensions', () => {
    const result = classifyFile('.gitignore')

    assert.strictEqual(result, 'Others')
  })

  test('uses the final extension for filenames with multiple extensions', () => {
    const result = classifyFile('report.pdf.zip')

    assert.strictEqual(result, 'Archives')
  })

  test('returns Others for filenames ending with a period', () => {
    const result = classifyFile('example.')

    assert.strictEqual(result, 'Others')
  })

  test('classifies filenames containing spaces correctly', () => {
    const result = classifyFile('My Personal Resume.pdf')

    assert.strictEqual(result, 'Documents')
  })
})
