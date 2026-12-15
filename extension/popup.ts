import { type Preferences, readPreferences, type Theme } from './preferences.ts'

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

// A second keystroke can change the selection while storage is still responding.
let latestSave = 0

async function save(change: Partial<Preferences>) {
  const revision = ++latestSave
  try {
    await chrome.storage.local.set(change)
    const preferences = await readPreferences()
    if (revision === latestSave) {
      display(preferences)
    }
  } catch {
    if (revision === latestSave) {
      status.textContent = 'Enregistrement impossible. Rouvrez l’extension pour réessayer.'
    }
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
