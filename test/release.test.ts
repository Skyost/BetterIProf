import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { unzipSync } from 'fflate'
import pkg from '../package.json' with { type: 'json' }
import { publish } from '../scripts/release.ts'

const env = {
  CI_API_V4_URL: 'https://forge.apps.education.fr/api/v4',
  CI_PROJECT_ID: '26044',
  CI_COMMIT_TAG: `v${pkg.version}`,
  CI_JOB_TOKEN: 'test-job-token'
}
const signing = { WEB_EXT_API_KEY: 'test-key', WEB_EXT_API_SECRET: 'test-secret' }
const project = `${env.CI_API_V4_URL}/projects/${env.CI_PROJECT_ID}`
const firefox = JSON.parse(readFileSync('dist/firefox/manifest.json', 'utf8')).browser_specific_settings.gecko

test('Mozilla sources include build instructions and the inputs for both variants', () => {
  const sources = unzipSync(readFileSync('dist/better-i-prof-sources.zip'))
  assert.match(new TextDecoder().decode(sources['README.md']), /npm ci\nnpm run build/)
  for (const name of [
    'package-lock.json',
    'scripts/build.ts',
    'scripts/firefox.ts',
    'extension/manifest.json',
    'extension/_locales/fr/messages.json',
    'extension/popup-forge.ts',
    'extension/popup.ts'
  ]) {
    assert.ok(readFileSync(name).equals(sources[name]!))
  }
  for (const name of Object.keys(sources)) {
    assert.doesNotMatch(name, /(^|\/)\.|node_modules|^dist\/|\.zip$|\.xpi$/)
  }
})

test('Firefox identities stay separate across releases', () => {
  const store = JSON.parse(readFileSync('dist/firefox-store/manifest.json', 'utf8')).browser_specific_settings.gecko
  assert.equal(firefox.id, '{7861ac59-8365-4465-94cb-b239e94f1984}')
  assert.equal(store.id, '{50a5ed23-259f-4386-b308-ba2c3bbf634c}')
})

function fakeForge(previous?: unknown, failUpload = '') {
  const uploads = new Map<string, Buffer>()
  const releases: string[] = []
  const request: typeof fetch = async (url, init) => {
    if (url === firefox.update_url) {
      assert.equal(init?.headers, undefined)
      return previous ? Response.json(previous) : new Response(null, { status: 404 })
    }
    assert.equal(new Headers(init?.headers).get('JOB-TOKEN'), env.CI_JOB_TOKEN)
    if (init?.method === 'PUT') {
      const file = String(url).split('/').pop()!
      assert.equal(url, `${project}/packages/generic/better-i-prof/${pkg.version}/${file}`)
      assert.ok(Buffer.isBuffer(init.body))
      uploads.set(file, init.body)
      return new Response(null, { status: file === failUpload ? 500 : 201 })
    }
    if (init?.method === 'POST') {
      assert.equal(url, `${project}/releases`)
      releases.push(String(init.body))
      return new Response(null, { status: 201 })
    }
    assert.equal(url, `${project}/releases/${env.CI_COMMIT_TAG}`)
    return new Response(null, { status: 404 })
  }
  return { request, uploads, releases }
}

test('Forge only publishes its own packages and advertises the exact signed XPI', async () => {
  const forge = fakeForge()
  const xpi = Buffer.from('mock signed XPI')
  await publish({ ...env, ...signing }, forge.request, () => xpi)
  assert.equal(forge.releases.length, 1)
  const { assets } = JSON.parse(forge.releases[0]!)
  assert.deepEqual(assets.links.map((link: { direct_asset_path: string }) => link.direct_asset_path), [
    '/better-i-prof-chrome.zip',
    '/better-i-prof-firefox.zip',
    '/better-i-prof-firefox.xpi',
    '/updates.json'
  ])
  assert.deepEqual(forge.uploads.get('better-i-prof-firefox.xpi'), xpi)
  const feed = JSON.parse(forge.uploads.get('updates.json')!.toString())
  assert.deepEqual(Object.keys(feed.addons), [firefox.id])
  assert.deepEqual(feed.addons[firefox.id].updates, [{
    version: pkg.version,
    update_link: `${project}/packages/generic/better-i-prof/${pkg.version}/better-i-prof-firefox.xpi`,
    update_hash: 'sha256:' + createHash('sha256').update(xpi).digest('hex'),
    applications: { gecko: { strict_min_version: firefox.strict_min_version } }
  }])
})

test('ZIP-only releases keep the previous signed update and never advertise a ZIP', async () => {
  const previous = { addons: { [firefox.id]: { updates: [{ version: '0.0.1', update_link: 'https://example.org/old.xpi' }] } } }
  for (const feed of [undefined, previous]) {
    const forge = fakeForge(feed)
    await publish(env, forge.request, () => assert.fail('Unexpected signing'))
    assert.equal(forge.uploads.has('better-i-prof-firefox.xpi'), false)
    assert.equal(forge.uploads.get('updates.json')?.toString(), JSON.stringify(feed))
    assert.equal(forge.releases.length, 1)
  }
})

test('failed signing or upload never exposes a new release', async () => {
  const forge = fakeForge(undefined, 'updates.json')
  await assert.rejects(publish({ ...env, ...signing }, forge.request, () => {
    throw new Error('Signature refusée')
  }), /Signature refusée/)
  assert.equal(forge.uploads.size, 0)
  await assert.rejects(publish({ ...env, ...signing }, forge.request, () => Buffer.from('mock XPI')), /updates.json/)
  assert.equal(forge.releases.length, 0)
})
