#!/usr/bin/env node
// Create a new patch version of a module's docs by copying its latest version folder.
//
//   pnpm docs:version <module> <new-version> [--from <version>]
//   pnpm docs:version admin-console v1.3.3
//
// Copies content/<locale>/<n>.<module>/<latest>/ to .../<new-version>/ for every locale
// that has the module. Shared folders (e.g. help) are not copied.
import { cpSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const VERSION_RE = /^v\d+\.\d+\.\d+$/
const contentDir = join(process.cwd(), 'content')

const [moduleName, newVersion, ...rest] = process.argv.slice(2)
const fromIndex = rest.indexOf('--from')
const fromVersion = fromIndex >= 0 ? rest[fromIndex + 1] : undefined

function fail(message) {
  console.error(`Error: ${message}`)
  console.error('Usage: pnpm docs:version <module> <new-version> [--from <version>]')
  process.exit(1)
}

if (!moduleName || !newVersion) fail('module and new version are required.')
if (!VERSION_RE.test(newVersion)) fail(`"${newVersion}" is not a version. Use the form v1.3.3.`)

const compare = (a, b) => {
  const pa = a.slice(1).split('.').map(Number)
  const pb = b.slice(1).split('.').map(Number)
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i]
  return 0
}

// Folder names may have an order prefix, e.g. "2.admin-console".
const findModuleDir = localeDir => readdirSync(localeDir, { withFileTypes: true })
  .find(d => d.isDirectory() && d.name.replace(/^\d+\./, '') === moduleName)?.name

const locales = readdirSync(contentDir, { withFileTypes: true })
  .filter(d => d.isDirectory() && d.name !== 'releases')
  .map(d => d.name)

let copied = 0
for (const locale of locales) {
  const moduleDirName = findModuleDir(join(contentDir, locale))
  if (!moduleDirName) continue
  const moduleDir = join(contentDir, locale, moduleDirName)

  const versions = readdirSync(moduleDir, { withFileTypes: true })
    .filter(d => d.isDirectory() && VERSION_RE.test(d.name))
    .map(d => d.name)
    .sort(compare)

  if (versions.includes(newVersion)) fail(`${locale}/${moduleDirName}/${newVersion} already exists.`)

  const source = fromVersion || versions.at(-1)
  if (!source || !versions.includes(source)) {
    console.warn(`Skip ${locale}: no version "${source ?? '(none)'}" to copy from.`)
    continue
  }

  const target = join(moduleDir, newVersion)
  cpSync(join(moduleDir, source), target, { recursive: true })

  const navFile = join(target, '.navigation.yml')
  if (existsSync(navFile)) {
    writeFileSync(navFile, readFileSync(navFile, 'utf8').replace(/^title:.*$/m, `title: ${newVersion}`))
  }

  console.log(`Copied ${locale}/${moduleDirName}/${source} → ${newVersion}`)
  copied++
}

if (!copied) fail(`module "${moduleName}" was not found.`)
console.log('\nNext: edit the pages that changed, and add the release to content/releases/.')
