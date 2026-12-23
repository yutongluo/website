import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { zipSync } from 'fflate'

function files(dir) {
  return Object.fromEntries(readdirSync(dir, { withFileTypes: true }).map(entry => {
    const path = dir + '/' + entry.name
    return [entry.name, entry.isDirectory() ? files(path) : readFileSync(path)]
  }))
}

writeFileSync('website.zip', zipSync(files('dist')))
