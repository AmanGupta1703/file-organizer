import { parseCliArgs } from './cli.js'
import { readDirectory } from './read-directory.js'
import { validateDirectory } from './validate-directory.js'

console.log(parseCliArgs())

validateDirectory('.').then((path) => readDirectory(path).then(console.log))
