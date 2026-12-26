import path from 'node:path'

const extensionMap = new Map([
  // Documents
  ['.pdf', 'Documents'],
  ['.doc', 'Documents'],
  ['.docx', 'Documents'],
  ['.txt', 'Documents'],
  ['.xlsx', 'Documents'],
  ['.pptx', 'Documents'],

  // Images
  ['.jpg', 'Images'],
  ['.jpeg', 'Images'],
  ['.png', 'Images'],
  ['.gif', 'Images'],
  ['.svg', 'Images'],
  ['.webp', 'Images'],

  // Videos
  ['.mp4', 'Videos'],
  ['.mkv', 'Videos'],
  ['.avi', 'Videos'],
  ['.mov', 'Videos'],
  ['.webm', 'Videos'],

  // Audio
  ['.mp3', 'Audio'],
  ['.wav', 'Audio'],
  ['.flac', 'Audio'],
  ['.aac', 'Audio'],
  ['.ogg', 'Audio'],

  // Archives
  ['.zip', 'Archives'],
  ['.rar', 'Archives'],
  ['.7z', 'Archives'],
  ['.tar', 'Archives'],
  ['.gz', 'Archives'],

  // Code
  ['.js', 'Code'],
  ['.ts', 'Code'],
  ['.py', 'Code'],
  ['.c', 'Code'],
  ['.cpp', 'Code'],
  ['.java', 'Code'],
  ['.html', 'Code'],
  ['.css', 'Code'],
])

function classifyFile(filename) {
  const extname = path.extname(filename)

  return extensionMap.get(extname.toLowerCase()) ?? 'Others'
}

export { classifyFile }
