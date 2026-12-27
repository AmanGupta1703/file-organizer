import { classifyFile } from './classify-file.js'

function getRequiredCategories(files) {
  const categories = new Set()

  for (const file of files) {
    const category = classifyFile(file)
    categories.add(category)
  }

  return categories
}

export { getRequiredCategories }
