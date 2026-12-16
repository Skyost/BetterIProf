import { globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { build } from 'esbuild'
import { compile } from 'sass'
import { Resvg } from '@resvg/resvg-js'
import { strToU8, zipSync } from 'fflate'
import pkg from '../package.json' with { type: 'json' }
import manifest from '../extension/manifest.json' with { type: 'json' }
import { firefoxSettings } from './firefox.ts'

const { version } = pkg
const channel = process.argv[2]
if (channel && channel !== 'store' && channel !== 'forge') {
  throw new Error('Choisissez la variante forge ou store.')
}

function archive(name: string, files: Record<string, Uint8Array>) {
  write(`dist/better-i-prof-${name}.zip`, zipSync(files, { mtime: new Date(2020, 0, 1) }))
}

function write(path: string, data: Uint8Array | string) {
  mkdirSync(join(path, '..'), { recursive: true })
  writeFileSync(path, data)
}

async function bundle(entry: string) {
  const result = await build({
    entryPoints: [entry],
    target: ['chrome123', 'firefox140'],
    loader: { '.svg': 'dataurl' },
    bundle: true,
    write: false
  })
  return result.outputFiles[0]!.contents
}

const font = 'node_modules/@fontsource-variable/dm-sans'
const license = readFileSync('LICENSE', 'utf8')
const fontLicense = readFileSync(`${font}/LICENSE`, 'utf8')
const assets = {
  font: readFileSync(`${font}/files/dm-sans-latin-wght-normal.woff2`),
  logo: readFileSync('extension/icons/plane.svg'),
  desk: readFileSync('extension/icons/desk.svg')
}

// Inline local assets to avoid web-accessible resources and network requests.
function stylesheet(entry: string) {
  const css = compile(entry, { style: 'compressed' }).css
  return strToU8(css.replace(/BIP_(font|logo|desk)/g, (_, key: keyof typeof assets) =>
    assets[key].toString('base64')))
}

const messages = `_locales/${manifest.default_locale}/messages.json`
const common: Record<string, Uint8Array> = {
  [messages]: readFileSync(`extension/${messages}`),
  'content.js': await bundle('extension/content.ts'),
  'content.css': stylesheet('extension/content.scss'),
  'LICENSE.txt': strToU8(license),
  'DM-Sans-LICENSE.txt': strToU8(fontLicense)
}
for (const [size, path] of Object.entries(manifest.icons)) {
  common[path] = new Resvg(assets.logo, { fitTo: { mode: 'width', value: Number(size) } }).render().asPng()
}

const popup = readFileSync('extension/popup.html', 'utf8')
for (const variant of ['forge', 'store'] as const) {
  if (channel && channel !== variant) {
    continue
  }
  const forge = variant === 'forge'
  const entry = forge ? 'extension/popup-forge' : 'extension/popup'
  const updates = forge ? readFileSync('extension/updates.html', 'utf8') : ''
  const files: Record<string, Uint8Array> = {
    ...common,
    'popup.html': strToU8(popup.replace('<!-- UPDATES -->', () => updates)),
    'popup.js': await bundle(`${entry}.ts`),
    'popup.css': stylesheet(`${entry}.scss`)
  }
  for (const browser of ['chrome', 'firefox']) {
    // Keep existing Forge paths for Pages, local installations and the release job.
    const target = forge ? browser : `${browser}-store`
    const settings = browser === 'firefox' ? firefoxSettings(variant) : { minimum_chrome_version: '123' }
    const config = { ...manifest, version, ...settings }
    files['manifest.json'] = strToU8(JSON.stringify(config, null, 2) + '\n')
    rmSync(`dist/${target}`, { recursive: true, force: true })
    for (const [name, data] of Object.entries(files)) {
      write(`dist/${target}/${name}`, data)
    }
    archive(target, files)
  }
}

// Include rebuild instructions and inputs for AMO, never local configuration or credentials.
const sources: Record<string, Uint8Array> = {
  'README.md': readFileSync('scripts/README.mozilla.md')
}
for (const path of globSync([
  'LICENSE',
  'package.json',
  'package-lock.json',
  'tsconfig.json',
  'scripts/{build.ts,firefox.ts,README.mozilla.md}',
  'extension/*.{ts,html,json,scss}',
  `extension/${messages}`,
  'extension/icons/*.svg',
  'demo/{demo.ts,demo.scss,fixture.ts,index.html,iprof.css,v4.json}'
]).sort()) {
  sources[path.replaceAll('\\', '/')] = readFileSync(path)
}
archive('sources', sources)

// The standalone demo embeds both the extension and the font.
if (!channel) {
  const demo = readFileSync('demo/index.html', 'utf8')
    .replace('/* STYLE */', () => [
      `/*!\n${license}\n${fontLicense}\n*/`,
      // I-Prof's own stylesheet, unchanged: the extension must cope with it.
      readFileSync('demo/iprof.css', 'utf8'),
      compile('demo/demo.scss').css,
      new TextDecoder().decode(common['content.css'])
    ].join('\n'))
  const script = new TextDecoder().decode(await bundle('demo/demo.ts'))
  write('dist/demo.html', demo.replace('/* SCRIPT */', () => script))
}
console.log(`Better I-Prof ${version} • ${channel ?? 'forge + store + démo'} • dist/`)
