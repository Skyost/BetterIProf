import { enhance } from '../extension/page.ts'
import { defaults, type Theme } from '../extension/preferences.ts'
import { fixture } from './fixture.ts'

const controls = document.querySelector('aside')!
const theme = controls.querySelector('select')!
const toggle = controls.querySelector('button')!
const settings = { ...defaults }

function render() {
  enhance({ ...settings, enabled: false })
  document.querySelectorAll('body > table, body > center').forEach(element => element.remove())
  controls.insertAdjacentHTML('beforebegin', fixture(location.hash.slice(1) || 'accueil'))
  enhance(settings)
}

window.addEventListener('hashchange', render)
theme.addEventListener('change', () => {
  settings.theme = theme.value as Theme
  enhance(settings)
})
toggle.addEventListener('click', () => {
  settings.enabled = !settings.enabled
  theme.disabled = !settings.enabled
  toggle.textContent = settings.enabled ? 'Retour en 2003' : 'Activer Better I-Prof'
  enhance(settings)
})
document.addEventListener('submit', (event) => {
  event.preventDefault()
  const form = event.target as HTMLFormElement
  if (form.name === 'bandeauTop') {
    location.hash = 'accueil'
  } else {
    form.querySelector('output')!.textContent = 'Démo uniquement, aucune donnée envoyée.'
  }
})
document.addEventListener('click', (event) => {
  if (event.target instanceof Element && event.target.closest('a[href="#retirer"]')) {
    event.preventDefault()
    document.querySelector('output')!.textContent = 'Démo uniquement, aucune suppression.'
    return
  }
  if (event.target instanceof Element && event.target.closest('a[href="#imprimer"]')) {
    event.preventDefault()
    window.print()
    return
  }
  const validate = event.target instanceof Element && event.target.closest('a[href="#valider"]')
  if (validate) {
    event.preventDefault()
    validate.closest('form')?.requestSubmit()
  }
})
document.addEventListener('change', (event) => {
  if (event.target instanceof HTMLSelectElement && event.target.id === 'folder') {
    for (const row of document.querySelectorAll<HTMLTableRowElement>('tr[data-theme]')) {
      row.hidden = event.target.selectedIndex !== 0 && row.dataset.theme !== event.target.value
    }
  }
})
render()
