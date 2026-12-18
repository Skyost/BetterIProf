import { enhance } from '../extension/page.ts'
import { defaults, type Theme } from '../extension/preferences.ts'
import { fixture, rollover } from './fixture.ts'

const controls = document.querySelector('aside')!
const theme = controls.querySelector('select')!
const toggle = controls.querySelector('button')!
const settings = { ...defaults }
let menuTimeout: number | undefined

function hideMenus() {
  window.clearTimeout(menuTimeout)
  document.querySelectorAll<HTMLElement>('.demo-menu').forEach(menu => menu.style.visibility = 'hidden')
}

// Mirrors the two V4 popups. The extension adds its own positioning,
// small-screen triggers and keyboard handling to these same links.
function dossierMenu(tab: string, id: string, links: Record<string, string>) {
  const image = document.querySelector<HTMLImageElement>(`img[name="o_${tab}"]`)
  if (!image) {
    return
  }
  const link = image.closest('a') ?? document.createElement('a')
  if (!link.parentElement) {
    image.replaceWith(link)
    link.append(image)
  }
  link.href = '#'
  link.setAttribute('aria-controls', id)
  const menu = document.createElement('div')
  menu.id = id
  menu.className = 'demo-menu'
  for (const [page, label] of Object.entries(links)) {
    if (menu.childElementCount) {
      const rule = document.createElement('div')
      rule.setAttribute('aria-hidden', 'true')
      rule.append(document.createElement('div'))
      menu.append(rule)
    }
    const item = document.createElement('a')
    item.href = '#' + page
    item.appendChild(document.createElement('div')).textContent = label
    menu.append(item)
  }
  controls.before(menu)
  const show = () => {
    hideMenus()
    if (!settings.enabled) {
      // V4 starts 4px below the artwork, not below the inline link's baseline.
      const box = image.getBoundingClientRect()
      const left = Math.min(box.left + (tab === 'carriere' ? 2 : 0), document.documentElement.clientWidth - menu.offsetWidth)
      menu.style.left = `${Math.max(0, left) + window.scrollX}px`
      menu.style.top = `${box.bottom + window.scrollY + 4}px`
    }
    menu.style.visibility = 'visible'
  }
  link.addEventListener('mouseenter', show)
  menu.addEventListener('mouseenter', () => window.clearTimeout(menuTimeout))
  link.addEventListener('click', (event) => {
    event.preventDefault()
    if (!settings.enabled) {
      show()
    }
  })
  menu.addEventListener('click', () => {
    // Choosing the current subpage won't trigger a new hashchange.
    hideMenus()
    if (menu.contains(document.activeElement)) {
      link.focus()
    }
  })
  const targets: HTMLElement[] = [link, menu]
  for (const el of targets) {
    el.addEventListener('mouseleave', (event) => {
      const next = event.relatedTarget
      if (!(next instanceof Node && targets.some(target => target.contains(next)))) {
        // Allow crossing the gap, including a diagonal path to the first item.
        window.clearTimeout(menuTimeout)
        menuTimeout = window.setTimeout(hideMenus, 500)
      }
    })
  }
}

function render() {
  hideMenus()
  enhance({ ...settings, enabled: false })
  document.querySelectorAll('body > table, body > center, body > .demo-menu').forEach(element => element.remove())
  controls.insertAdjacentHTML('beforebegin', fixture(location.hash.slice(1) || 'accueil'))
  dossierMenu('carriere', 'menu1', {
    carriere: 'Corps / Grades / Echelons',
    positions: 'Positions et Congés',
    modalites: 'Modalités de Service',
    notation: 'Notation'
  })
  dossierMenu('rapports', 'menu2', {
    rapports: 'Consultation du rapport en cours',
    historiques: 'Consultation des anciens rapports d inspection'
  })
  for (const image of document.querySelectorAll<HTMLImageElement>('a > img')) {
    const hover = rollover(image.src)
    if (!hover) {
      continue
    }
    const link = image.parentElement!
    const update = () => {
      if (!settings.enabled && link.matches(':hover, :focus-visible')) {
        image.srcset = hover
      } else {
        image.removeAttribute('srcset')
      }
    }
    for (const event of ['mouseenter', 'mouseleave', 'focus', 'blur']) {
      link.addEventListener(event, update)
    }
  }
  enhance(settings)
}

window.addEventListener('hashchange', render)
theme.addEventListener('change', () => {
  settings.theme = theme.value as Theme
  enhance(settings)
})
toggle.addEventListener('click', () => {
  hideMenus()
  document.querySelectorAll('a > img[srcset]').forEach(image => image.removeAttribute('srcset'))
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
  if (event.target instanceof HTMLInputElement && event.target.name === 'ajoutPj' && event.target.form) {
    const form = event.target.form
    const file = form.querySelector<HTMLInputElement>('input[name=pieceJointe]')?.files?.[0]
    form.querySelector('output')!.textContent = file
      ? `Démo uniquement, fichier sélectionné « ${file.name} ». Aucun envoi.`
      : 'Choisissez un fichier à joindre.'
    return
  }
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
      row.hidden = event.target.value !== 'Tous' && row.dataset.theme !== event.target.value
    }
  }
})
render()
