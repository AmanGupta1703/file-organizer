import { parseArgs } from 'node:util'

function parseCliArgs(args) {
  const { values, positionals } = parseArgs({
    args,
    options: {
      'dry-run': {
        type: 'boolean',
        short: 'd',
        default: false,
      },
      rename: {
        short: 'r',
        type: 'boolean',
        default: false,
      },
    },
    allowPositionals: true,
  })

  if (positionals.length > 1) {
    throw new Error('Only one directory can be specified.')
  }

  return {
    directory: positionals[0],
    dryRun: values['dry-run'],
    rename: values.rename,
  }
}

export { parseCliArgs }
