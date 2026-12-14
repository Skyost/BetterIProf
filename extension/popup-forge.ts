import './popup.ts'
import { isNewer, latestRelease } from './updates.ts'

const { version } = chrome.runtime.getManifest()
const check = document.querySelector<HTMLButtonElement>('#check-updates')!
const result = document.querySelector('#update-status')!
const link = document.querySelector<HTMLAnchorElement>('#release')!
document.querySelector('#version')!.textContent = version

check.addEventListener('click', async () => {
  check.disabled = true
  link.hidden = true
  result.textContent = 'Vérification en cours…'
  try {
    const release = await latestRelease()
    if (!release) {
      result.textContent = 'Aucune version stable trouvée sur La Forge.'
    } else if (isNewer(release.version, version)) {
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
