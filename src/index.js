import { parseCliArgs } from './cli.js'
import { validateDirectory } from './validate-directory.js'

console.log(parseCliArgs())

validateDirectory('.').then(console.log)
