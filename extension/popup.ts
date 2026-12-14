import { readPreferences, type Preferences, type Theme } from './preferences.ts'
import { isNewer, latestRelease } from './updates.ts'

const toggle = document.querySelector<HTMLInputElement>('#enabled')!
const options = document.querySelector('fieldset')!
const status = document.querySelector('form [role=status]')!
const radios = document.querySelectorAll<HTMLInputElement>('[name=theme]')

function display({ enabled, theme }: Preferences) {
  toggle.checked = enabled
  toggle.disabled = false
  options.disabled = !enabled
  for (const radio of radios) {
    radio.checked = radio.value === theme
  }
  document.documentElement.dataset.bip = theme
  status.textContent = enabled ? 'Appliqué automatiquement sur I-Prof.' : 'Retour en 2003. Les GIF vous saluent.'
}

async function save(change: Partial<Preferences>) {
  try {
    await chrome.storage.local.set(change)
    display(await readPreferences())
  } catch {
    status.textContent = 'Enregistrement impossible. Rouvrez l’extension pour réessayer.'
  }
}

toggle.addEventListener('change', () => save({ enabled: toggle.checked }))
for (const radio of radios) {
  radio.addEventListener('change', () => save({ theme: radio.value as Theme }))
}
// Firefox may install the extension without access to the sites it styles.
const access = document.querySelector<HTMLElement>('.access')!
const manifest = chrome.runtime.getManifest()
const origins = manifest.content_scripts?.flatMap(script => script.matches ?? []) ?? []

async function checkAccess() {
  const granted = await Promise.all(origins.map(origin => chrome.permissions.contains({ origins: [origin] })))
  access.hidden = granted.some(Boolean)
}

access.querySelector('button')!.addEventListener('click', async () => {
  try {
    await chrome.permissions.request({ origins })
  } finally {
    await checkAccess()
  }
})
checkAccess().catch(() => {
  access.hidden = true
})

readPreferences().then(display).catch(() => {
  status.textContent = 'Impossible de charger vos préférences.'
})

const check = document.querySelector<HTMLButtonElement>('#check-updates')!
const result = document.querySelector('#update-status')!
const link = document.querySelector<HTMLAnchorElement>('#release')!
document.querySelector('#version')!.textContent = manifest.version

check.addEventListener('click', async () => {
  check.disabled = true
  link.hidden = true
  result.textContent = 'Vérification en cours…'
  try {
    const release = await latestRelease()
    if (!release) {
      result.textContent = 'Aucune version stable trouvée sur La Forge.'
    } else if (isNewer(release.version, manifest.version)) {
      result.textContent = `La version ${release.version} est disponible.`
      link.href = release.url
      link.hidden = false
    } else {
      result.textContent = 'Better I-Prof est à jour.'
    }
  } catch {
    result.textContent = 'Vérification impossible. Réessayez plus tard.'
  } finally {
    check.disabled = false
  }
})
