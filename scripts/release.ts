import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import pkg from '../package.json' with { type: 'json' }
import { firefoxSettings, updateUrl } from './firefox.ts'

function signFirefox() {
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
    'dist/better-i-prof-sources.zip',
    '--timeout',
    '600000'
  ], { stdio: 'inherit' })
  const signed = readdirSync('dist/signed').filter(file => file.endsWith('.xpi'))
  if (signed.length !== 1) {
    throw new Error('Signature Firefox non confirmée.')
  }
  return readFileSync(join('dist/signed', signed[0]!))
}

export async function publish(env: NodeJS.ProcessEnv, request: typeof fetch, sign: typeof signFirefox) {
  const { CI_API_V4_URL, CI_PROJECT_ID, CI_JOB_TOKEN, CI_COMMIT_TAG, CI_COMMIT_TAG_MESSAGE, WEB_EXT_API_KEY, WEB_EXT_API_SECRET } = env

  if (!CI_API_V4_URL || !CI_PROJECT_ID || !CI_JOB_TOKEN || CI_COMMIT_TAG !== `v${pkg.version}`) {
    throw new Error('Ce job nécessite un tag de La Forge correspondant à la version de package.json.')
  }
  const project = `${CI_API_V4_URL}/projects/${CI_PROJECT_ID}`
  const headers = { 'JOB-TOKEN': CI_JOB_TOKEN }
  const release = await request(`${project}/releases/${CI_COMMIT_TAG}`, { headers, redirect: 'error' })
  if (release.status !== 404) {
    throw new Error(`Publication annulée. La vérification de la version a renvoyé HTTP ${release.status}.`)
  }

  const registry = `${project}/packages/generic/better-i-prof/${pkg.version}`
  const files: Record<string, Buffer<ArrayBuffer>> = {}
  const { gecko } = firefoxSettings('forge').browser_specific_settings
  for (const browser of ['chrome', 'firefox']) {
    const manifest = JSON.parse(readFileSync(`dist/${browser}/manifest.json`, 'utf8'))
    if (manifest.version !== pkg.version) {
      throw new Error(`Version incorrecte dans le manifeste ${browser}.`)
    }
    if (browser === 'firefox') {
      const actual = manifest.browser_specific_settings.gecko
      if (actual.id !== gecko.id || actual.update_url !== updateUrl) {
        throw new Error('La signature est réservée à la variante Firefox de La Forge.')
      }
    }
    const name = `better-i-prof-${browser}.zip`
    files[name] = readFileSync(join('dist', name))
  }

  if (WEB_EXT_API_KEY || WEB_EXT_API_SECRET) {
    if (!WEB_EXT_API_KEY || !WEB_EXT_API_SECRET) {
      throw new Error('La configuration de la signature Firefox est incomplète.')
    }
    const xpi = sign()
    files['better-i-prof-firefox.xpi'] = xpi
    const update = {
      version: pkg.version,
      update_link: `${registry}/better-i-prof-firefox.xpi`,
      update_hash: 'sha256:' + createHash('sha256').update(xpi).digest('hex'),
      applications: { gecko: { strict_min_version: gecko.strict_min_version } }
    }
    files['updates.json'] = Buffer.from(JSON.stringify({ addons: { [gecko.id]: { updates: [update] } } }))
  } else {
    // The permalink follows the latest release, even if it only provides unsigned ZIPs.
    // Preserve the last signed update and never forward the CI token through redirects.
    const previous = await request(updateUrl)
    if (previous.ok) {
      const feed = await previous.json()
      if (!Array.isArray(feed.addons?.[gecko.id]?.updates)) {
        throw new Error('Le manifeste de mise à jour Firefox est invalide.')
      }
      files['updates.json'] = Buffer.from(JSON.stringify(feed))
    } else if (previous.status !== 404) {
      throw new Error(`Lecture du manifeste Firefox impossible (HTTP ${previous.status}).`)
    }
  }

  // Publish the release only once every download is available in the package registry.
  const links = []
  for (const [name, body] of Object.entries(files)) {
    const url = `${registry}/${name}`
    const upload = await request(url, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/octet-stream' },
      body,
      redirect: 'error'
    })
    if (!upload.ok) {
      throw new Error(`Échec du dépôt de ${name} (HTTP ${upload.status}).`)
    }
    links.push({ name, url, direct_asset_path: '/' + name, link_type: 'package' })
  }

  const result = await request(`${project}/releases`, {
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
}

if (import.meta.main) {
  await publish(process.env, fetch, signFirefox)
}
