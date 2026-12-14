import { readFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { build } from 'esbuild'
import { compile } from 'sass'
import { Resvg } from '@resvg/resvg-js'
import { zipSync, strToU8 } from 'fflate'
import pkg from '../package.json' with { type: 'json' }
import manifest from '../extension/manifest.json' with { type: 'json' }

const { version } = pkg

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

const files: Record<string, Uint8Array> = {
  'content.js': await bundle('extension/content.ts'),
  'content.css': stylesheet('extension/content.scss'),
  'popup.html': readFileSync('extension/popup.html'),
  'popup.js': await bundle('extension/popup.ts'),
  'popup.css': stylesheet('extension/popup.scss'),
  'LICENSE.txt': strToU8(license),
  'DM-Sans-LICENSE.txt': strToU8(fontLicense)
}
for (const [size, path] of Object.entries(manifest.icons)) {
  files[path] = new Resvg(assets.logo, { fitTo: { mode: 'width', value: Number(size) } }).render().asPng()
}

const firefox = {
  browser_specific_settings: {
    gecko_android: { strict_min_version: '142.0' },
    gecko: {
      id: '{7861ac59-8365-4465-94cb-b239e94f1984}',
      strict_min_version: '140.0',
      data_collection_permissions: { required: ['none'] }
    }
  }
}

for (const browser of ['chrome', 'firefox']) {
  const settings = browser === 'firefox' ? firefox : { minimum_chrome_version: '123' }
  const config = { ...manifest, version, ...settings }
  files['manifest.json'] = strToU8(JSON.stringify(config, null, 2) + '\n')
  rmSync(`dist/${browser}`, { recursive: true, force: true })
  for (const [name, data] of Object.entries(files)) {
    write(`dist/${browser}/${name}`, data)
  }
  write(`dist/better-i-prof-${browser}.zip`, zipSync(files, { mtime: new Date(2020, 0, 1) }))
}

// The standalone demo embeds both the extension and the font.
const demo = readFileSync('demo/index.html', 'utf8')
  .replace('/* STYLE */', () => [
    `/*!\n${license}\n${fontLicense}\n*/`,
    compile('demo/demo.scss').css,
    new TextDecoder().decode(files['content.css'])
  ].join('\n'))
const script = new TextDecoder().decode(await bundle('demo/demo.ts'))
write('dist/demo.html', demo.replace('/* SCRIPT */', () => script))
console.log('Better I-Prof ' + version + ' • dist/chrome, dist/firefox, ZIP et dist/demo.html')
