import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import pkg from '../package.json' with { type: 'json' }

const {
  CI_API_V4_URL,
  CI_PROJECT_ID,
  CI_JOB_TOKEN,
  CI_COMMIT_TAG,
  CI_COMMIT_TAG_MESSAGE,
  WEB_EXT_API_KEY,
  WEB_EXT_API_SECRET
} = process.env

if (!CI_API_V4_URL || !CI_PROJECT_ID || !CI_JOB_TOKEN || CI_COMMIT_TAG !== `v${pkg.version}`) {
  throw new Error('Ce job nécessite un tag de La Forge correspondant à la version de package.json.')
}
const project = `${CI_API_V4_URL}/projects/${CI_PROJECT_ID}`
const headers = { 'JOB-TOKEN': CI_JOB_TOKEN }
const release = await fetch(`${project}/releases/${CI_COMMIT_TAG}`, { headers, redirect: 'error' })
if (release.status !== 404) {
  throw new Error(`Publication annulée. La vérification de la version a renvoyé HTTP ${release.status}.`)
}

const files = ['better-i-prof-chrome.zip', 'better-i-prof-firefox.zip']
for (const browser of ['chrome', 'firefox']) {
  const manifest = JSON.parse(readFileSync(`dist/${browser}/manifest.json`, 'utf8'))
  if (manifest.version !== pkg.version || !existsSync(`dist/better-i-prof-${browser}.zip`)) {
    throw new Error(`Archive ${browser} absente ou version incorrecte.`)
  }
}

if (WEB_EXT_API_KEY || WEB_EXT_API_SECRET) {
  if (!WEB_EXT_API_KEY || !WEB_EXT_API_SECRET) {
    throw new Error('La configuration de la signature Firefox est incomplète.')
  }
  execFileSync('git', [
    'archive',
    '--format=zip',
    '-o',
    'dist/sources.zip',
    'HEAD',
    '--',
    'LICENSE',
    'README.md',
    'package.json',
    'package-lock.json',
    'tsconfig.json',
    'scripts',
    'extension',
    'demo'
  ])
  execFileSync('npx', [
    '--yes',
    'web-ext@10.10.0',
    'sign',
    '--channel',
    'unlisted',
    '--source-dir',
    'dist/firefox',
    '--artifacts-dir',
    'dist/signed',
    '--upload-source-code',
    'dist/sources.zip',
    '--timeout',
    '600000'
  ], { stdio: 'inherit' })
  const signed = readdirSync('dist/signed').filter(file => file.endsWith('.xpi'))
  if (signed.length !== 1) {
    throw new Error('Signature Firefox non confirmée.')
  }
  files.unshift(join('signed', signed[0]!))
}

// Publish the release only once every download is available in the package registry.
const links = []
for (const file of files) {
  const name = file.endsWith('.xpi') ? 'better-i-prof-firefox.xpi' : file
  const url = `${project}/packages/generic/better-i-prof/${pkg.version}/${name}`
  const upload = await fetch(url, {
    method: 'PUT',
    headers: { ...headers, 'Content-Type': 'application/octet-stream' },
    body: readFileSync(join('dist', file)),
    redirect: 'error'
  })
  if (!upload.ok) {
    throw new Error(`Échec du dépôt de ${name} (HTTP ${upload.status}).`)
  }
  links.push({ name, url, direct_asset_path: '/' + name, link_type: 'package' })
}

const result = await fetch(`${project}/releases`, {
  method: 'POST',
  headers: { ...headers, 'Content-Type': 'application/json' },
  redirect: 'error',
  body: JSON.stringify({
    tag_name: CI_COMMIT_TAG,
    name: `Better I-Prof ${CI_COMMIT_TAG}`,
    description: CI_COMMIT_TAG_MESSAGE?.trim() || `Better I-Prof ${CI_COMMIT_TAG}`,
    assets: { links }
  })
})
if (!result.ok) {
  throw new Error(`Échec de la publication (HTTP ${result.status}).`)
}
