import { icon, type Icon } from './icons.ts'
import plane from './icons/plane.svg'
import type { Preferences } from './preferences.ts'

// I-Prof uses named images and form fields in its scripts. Leave the actual
// controls in place, including the image submitter and its click coordinates.
const sections = [
  { id: 'courrier', label: 'Votre Courrier', title: /courrier|messagerie/i, description: /correspondant|message/i },
  { id: 'dossier', label: 'Votre Dossier', title: /dossier/i, description: /dossier|situation/i },
  { id: 'perspectives', label: 'Vos Perspectives', title: /perspective/i, description: /perspective/i },
  { id: 'cv', label: 'Votre Curriculum Vitae', title: /\bc\.?\s*v\b|curriculum/i, description: /curriculum|diplôme/i },
  { id: 'services', label: 'Vos Services', title: /service/i, description: /service|siam/i },
  { id: 'guides', label: 'Les guides', title: /guide/i, description: /procédure|guide|documentaire/i }
] as const

const changes: (() => void)[] = []

// Some V4 subpages share the same active tab, or have no tabs at all.
const detailTitles = new Map([
  ['dossier_carriere_notation', 'Notation'],
  ['dossier_carriere_positionconge', 'Positions et congés'],
  ['dossier_carriere_modaliteservice', 'Modalités de service'],
  ['consultation_rapports_inspection', 'Rapports d’inspection'],
  ['anciens_rapports_inspection', 'Anciens rapports d’inspection'],
  ['cv_editer', 'Éditer votre CV'],
  ['courriere_detailmessage', 'Lecture d’un message'],
  ['courriere_emissionmessage', 'Écrire un message'],
  ['courriere_repondremessage', 'Répondre à un message'],
  ['courriere_archivedetails', 'Message archivé'],
  ['courriere_archive', 'Archives du courrier']
])

function pageTitle(pageCode: string) {
  if (window !== window.top) {
    return
  }
  const main = document.querySelector('[data-bip-main]')
  const folder = main?.querySelector('[data-bip-mailbar] a[aria-current=page] .bip-tab')?.textContent
  // Use navigation labels only. Message subjects, names and form values
  // must not appear in the browser's tab strip or history.
  const label = detailTitles.get(pageCode)
    ?? (folder ? `Messages ${folder.toLowerCase()}` : undefined)
    ?? main?.querySelector('[data-bip-tabs] .bip-tab[aria-current]')?.textContent
    ?? (document.querySelector('.bip-banner') ? 'Accueil' : undefined)
    ?? main?.querySelector(':scope > h1')?.textContent
    ?? document.querySelector('[data-bip-error] .bip-title')?.textContent
  if (!label?.trim()) {
    return
  }
  const original = document.head.querySelector('title')?.textContent
  document.title = `${label.trim()} | I-Prof`
  changes.push(() => {
    if (original === undefined) {
      document.head.querySelector('title')?.remove()
    } else {
      document.title = original
    }
  })
}

function favicon() {
  if (window !== window.top) {
    return
  }
  // Reinsert the original links on restore so browsers reconsider the icon.
  const originals = document.head.querySelectorAll('link[rel~="icon" i]')
  const replacement = document.createElement('link')
  replacement.rel = 'icon'
  replacement.type = 'image/svg+xml'
  replacement.sizes.value = 'any'
  replacement.href = plane
  changes.push(() => replacement.remove())
  for (const link of originals) {
    const position = document.createComment('I-Prof')
    link.replaceWith(position)
    changes.push(() => position.replaceWith(link))
  }
  document.head.append(replacement)
}

// Set an attribute now and give it back its previous value on restore.
function setAttr(node: Element, name: string, value: string) {
  const previous = node.getAttribute(name)
  node.setAttribute(name, value)
  changes.push(() => {
    if (previous === null) {
      node.removeAttribute(name)
    } else {
      node.setAttribute(name, previous)
    }
  })
}

function mark(node: Element, attribute: string, value = '') {
  setAttr(node, 'data-bip-' + attribute, value)
}

function landmark(cell: Element | null, role: 'banner' | 'main' | 'navigation' | 'contentinfo') {
  const tag = { navigation: 'nav', banner: 'header', main: 'main', contentinfo: 'footer' }[role]
  if (cell && !cell.hasAttribute('role') && !document.querySelector(`[role="${role}"], ${tag}`)) {
    setAttr(cell, 'role', role)
  }
}

function addition(tag: 'div' | 'span' | 'h1' | 'h2' | 'p', style: string, text = '') {
  const element = document.createElement(tag)
  element.className = 'bip-' + style
  element.hidden = true // The print stylesheet keeps the original I-Prof layout.
  element.textContent = text
  changes.push(() => element.remove())
  return element
}

function caption(image: HTMLImageElement) {
  return (image.alt.trim() || image.title.trim()).replace(/\s+/g, ' ')
}

function filename(image: HTMLImageElement) {
  return image.src.split('/').pop()?.split('?')[0]?.toLowerCase() ?? ''
}

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

function labelControl(input: Field | null | undefined, label: string) {
  if (input && !input.hasAttribute('aria-label') && !input.hasAttribute('aria-labelledby') && !input.labels?.length) {
    setAttr(input, 'aria-label', label)
  }
}

// V4 puts its prompts in adjacent cells, sometimes outside the form element.
// Prefer the actual text for variants whose field names differ by academy.
function labelFields(main: HTMLElement, labels: Record<string, string>) {
  for (const field of main.querySelectorAll<Field>('input:not([type=hidden], [type=submit], [type=button], [type=image]), select, textarea')) {
    let label = Object.hasOwn(labels, field.name) ? labels[field.name] : undefined
    if (field.type === 'radio' || (field.type === 'checkbox' && !label)) {
      let next = field.nextSibling
      while (next?.nodeType === Node.TEXT_NODE && !next.textContent?.trim()) {
        next = next.nextSibling
      }
      if (next?.nodeType === Node.TEXT_NODE || (next instanceof Element && next.matches('font,b,span'))) {
        label = next.textContent?.trim() || label
      }
    }
    if (!label && !field.title) {
      const prompt = field.closest('td')?.previousElementSibling
      if (prompt && !prompt.querySelector('input,select,textarea,table')) {
        label = prompt.textContent.trim().replace(/^[•\s]+|[\s:*]+$/g, '')
      }
    }
    if (label && label.length <= 120) {
      labelControl(field, label)
    }
  }
}

// One primary action per group: printing, cancelling and going back stay secondary.
const secondary = /^(imprimer|éditer|annuler|retour|précédent|suivant)\b/i

function decorate(image: HTMLImageElement, label: string, style: string, glyph?: Icon) {
  const link = image.closest('a')
  if (!label || image.hasAttribute('usemap') || image.hasAttribute('onclick')
    || (link && (link.textContent?.trim() || link.querySelectorAll('img').length !== 1))) {
    return
  }
  // Some V4 alt texts start in lower case, such as "signaler un changement".
  if (style === 'button' || style === 'tab') {
    label = label.charAt(0).toLocaleUpperCase('fr') + label.slice(1)
  }
  const span = addition('span', style, label)
  if (glyph) {
    span.prepend(icon(glyph))
  }
  if (style === 'button' && secondary.test(label)) {
    span.classList.add('bip-secondary')
  }
  mark(image, 'image')
  if (link) {
    mark(link, 'link', style)
  }
  image.after(span)
  return span
}

function imageButton(input: HTMLInputElement, kind: 'home' | 'submit', label: string) {
  const visual = addition('span', kind === 'home' ? 'brand' : 'submit', label)
  visual.setAttribute('aria-hidden', 'true')
  if (kind === 'home') {
    visual.append(addition('span', 'version', 'v5'))
  }
  input.before(visual)
  mark(input, kind)
}

function header() {
  const home = document.querySelector<HTMLInputElement>('input[type=image][name=presentation]')
  const logo = home?.closest('table.bandeau') ?? document.querySelector('form[name=bandeauTop]')?.closest('table')
  // V4 nests the logo form in a second table with the same class.
  const table = logo?.parentElement?.closest('table.bandeau') ?? logo
  if (!table) {
    return
  }
  mark(table, 'header')
  landmark(table.closest('td'), 'banner')
  if (home) {
    imageButton(home, 'home', 'Better I-Prof')
    labelControl(home, 'Accueil I-Prof')
  }
  for (const image of table.querySelectorAll<HTMLImageElement>('a img')) {
    const href = image.closest('a')!.getAttribute('href') ?? ''
    const name = filename(image)
    if (name.startsWith('b_quitter_') || /quitter|déconnexion/i.test(href + caption(image))) {
      decorate(image, 'Quitter', 'utility', 'exit')
    } else if (name.startsWith('b_aide_') || /aide/i.test(href + caption(image)) || (!caption(image) && /wopen/i.test(href))) {
      decorate(image, 'Aide', 'utility', 'help')
    }
  }
}

function readDescription(arrow: Element) {
  const row = arrow.closest('tr')
  const interactive = 'a,button,input,textarea,select,iframe,table,[onclick],[hidden],[role=alert],[contenteditable]'
  if (!row || row.matches(interactive) || row.querySelector(interactive) || row.querySelectorAll('img').length !== 1) {
    return
  }
  const text = row.innerText.replace(/\s+/g, ' ').trim()
  if (text && text.length <= 350) {
    return { row, text }
  }
}

interface MenuItem {
  section: typeof sections[number]
  span: HTMLElement
  link: HTMLAnchorElement | null
  row: HTMLTableRowElement
  label: string
}

function mainMenu(table: HTMLTableElement, pageCode: string) {
  const items: MenuItem[] = []
  for (const image of table.querySelectorAll<HTMLImageElement>('img')) {
    // The active image has alt="dossier" even for the inbox, CV, etc.
    const active = /^s_([a-z]+)_on\./.exec(filename(image))?.[1]
    const section = sections.find(item => item.id === (active === 'courriere' ? 'courrier' : active))
      ?? sections.find(item => item.title.test(caption(image)))
    if (!section) {
      continue
    }
    const label = active ? section.label : caption(image)
    const span = decorate(image, label, 'section', section.id)
    if (!span) {
      continue
    }
    const link = image.closest('a')
    const row = image.closest('tr')!
    mark(row, 'item', section.id)
    if (!link) {
      span.setAttribute('aria-current', 'page')
    }
    items.push({ section, span, link, row, label })
  }
  // Some versions insert empty rows or spacer GIFs between menu buttons.
  for (const row of table.rows) {
    if (!row.textContent?.trim() && !row.matches('[onclick]') && !row.querySelector('[onclick], :not(td, br, center, img)')
      && Array.from(row.querySelectorAll('img')).every(image => /\/(vide|transparent)\.gif|\/logoIprofV4/i.test(image.src))) {
      mark(row, 'folded')
    }
  }

  const side = table.closest('td')
  const layout = side?.closest('tr')
  const main = layout && Array.from(layout.cells).find(cell => cell !== side && (
    cell.width === '100%' || cell.querySelector('img[src*="fleche" i],table,form')
  ))
  if (!side || !main || !layout || !items.length) {
    return
  }
  // On some detail pages even the current menu entry is a link, just like on Home.
  const editor = !!main.querySelector('form[name=formValider]')
    && /^cv_\w+_miseajour/.test(pageCode)
  const mail = /^courriere(_|$)/.test(pageCode)
  const parent = editor ? 'cv' : mail ? 'courrier' : undefined
  const current = items.find(item => !item.link) ?? items.find(item => item.section.id === parent)
  mark(side, 'side')
  mark(layout, 'layout')
  mark(main, 'main', current?.section.id)
  mark(table, 'nav')
  landmark(side, 'navigation')
  landmark(main, 'main')

  if (current) {
    if (current.link) {
      current.span.setAttribute('aria-current', 'true')
    }
    let title = current.label
    if (current.section.id === 'cv') {
      curriculum(main, editor, pageCode)
      if (editor) {
        title = 'Mise à jour du CV'
      }
    } else if (current.section.id === 'courrier') {
      title = mailbox(main, pageCode) ?? title
    }
    if (!main.querySelector('h1')) {
      main.prepend(addition('h1', 'title', title))
    }
    return
  }
  dashboard(table, layout, main, items)
}

// Turn the home page's menu into six cards.
function dashboard(table: HTMLTableElement, layout: HTMLTableRowElement, main: HTMLTableCellElement, items: MenuItem[]) {
  // Help and sign-out can also have six links, but already have a page title.
  if (main.querySelector('h1') || new Set(items.map(item => item.section)).size !== sections.length || items.length !== sections.length) {
    return
  }

  const banner = addition('div', 'banner')
  banner.append(addition('h1', 'title', 'Votre espace carrière'))

  // Only fold six unambiguous, plain-text help rows into the original links.
  // Leave notices, other variants and all interactive content where they are.
  const rows = Array.from(main.querySelectorAll('img[src*="fleche" i]'), readDescription)
  const cards = items.map((item) => {
    const matches = rows.filter(row => row && item.section.description.test(row.text))
    const [description] = matches
    if (matches.length === 1 && description && item.row.parentElement === table.tBodies[0]) {
      return { item, description }
    }
  }).filter(card => !!card)
  if (rows.length !== sections.length || cards.length !== sections.length
    || new Set(cards.map(card => card.description.row)).size !== sections.length) {
    main.prepend(banner)
    return
  }
  mark(layout, 'dashboard')
  table.before(banner)
  for (const { item, description } of cards) {
    mark(description.row, 'folded')
    const body = addition('span', 'description', description.text)
    item.span.append(icon('arrow'))
    item.span.after(body)
  }
}

// On some replies V4 leaks a second copy of the message out of a hidden
// field. Its table, followed by a stray "/>, takes up the first column
// above the toolbar. Fold only a verified duplicate, never the form itself.
function foldRepeatedMessage(main: HTMLElement) {
  const fields = main.querySelector('textarea[name=corps]')?.closest('table')
  const first = fields?.parentElement?.closest('table')?.rows[0]
  const cell = first?.cells[0]
  const copy = cell?.querySelector(':scope > table:only-child')
  const quote = fields?.querySelector('td > pre > table:only-child')
  if (!first || first.cells.length !== 1 || !cell || !copy || !quote
    || !first.nextElementSibling?.querySelector('.sousMenuCourrier')
    || cell.querySelector('input:not([type=hidden]), textarea, select, button, [onclick], [contenteditable]')) {
    return
  }
  const residue = Array.from(cell.childNodes).filter(node => node.nodeType === Node.TEXT_NODE)
    .map(node => node.textContent).join('').trim()
  if (residue !== '"/>' || !quote.textContent.trim() || copy.textContent.trim() !== quote.textContent.trim()) {
    return
  }
  const cells = Array.from(copy.querySelectorAll('td, th'))
  const quoted = quote.querySelectorAll('td, th')
  if (cells.length && cells.length === quoted.length && cells.every((td, i) => td.isEqualNode(quoted[i]!))) {
    mark(first, 'folded')
  }
}

function mailbox(main: HTMLElement, pageCode: string) {
  const reply = pageCode === 'courriere_repondremessage'
  if (pageCode === 'courriere_detailmessage') {
    mark(main, 'message')
    const marker = main.querySelector('pre + font[color=white i]')
    if (marker && !marker.children.length && /^\[\d+\]$/.test(marker.textContent.trim())) {
      mark(marker, 'folded')
    }
  } else if (reply || pageCode === 'courriere_emissionmessage') {
    mark(main, 'compose')
    labelFields(main, { sujet: 'Objet', corps: 'Message', pieceJointe: 'Pièce jointe', codeThemeEnCours: 'Choix du thème' })
    if (reply) {
      foldRepeatedMessage(main)
      return 'Répondre à un message'
    }
    return 'Écrire un message'
  } else if (pageCode === 'courriere_archivedetails') {
    mark(main, 'archives')
    mark(main, 'archive-detail')
    return 'Message archivé'
  } else if (pageCode === 'courriere_archive') {
    mark(main, 'archives')
    labelFields(main, {
      idTheme: 'Thème',
      texteEstActive: 'Filtrer par texte',
      idTexte: 'Champ à rechercher',
      valTexte: 'Texte recherché',
      operationDateEstActive: 'Filtrer par date',
      idOperationDate: 'Comparaison de date',
      valDate: 'Date d’émission'
    })
    archiveResults(main)
  }
}

function archiveResults(main: HTMLElement) {
  for (const table of main.querySelectorAll<HTMLTableElement>('table.stripe')) {
    const header = Array.from(table.rows).find(row => row.querySelector(':scope > th'))
    if (!header) {
      continue
    }
    mark(table, 'results')
    for (const cell of header.cells) {
      const label = cell.textContent.trim()
      for (const image of cell.querySelectorAll<HTMLImageElement>('img[src*="/tri_" i]')) {
        const ascending = filename(image).startsWith('tri_asc')
        const link = image.closest('a')
        if (link && !link.hasAttribute('aria-label') && !link.hasAttribute('aria-labelledby')) {
          setAttr(link, 'aria-label', label + (ascending ? ' – Tri croissant' : ' – Tri décroissant'))
        }
        if (filename(image).endsWith('_on.gif') && !cell.hasAttribute('aria-sort')) {
          setAttr(cell, 'aria-sort', ascending ? 'ascending' : 'descending')
        }
      }
    }
    // V4 adds an empty trailing heading that no result row fills.
    const rows = Array.from(table.rows).filter(row => row !== header)
    const columns = Math.max(0, ...rows.map(row => row.cells.length))
    for (const cell of Array.from(header.cells).slice(columns)) {
      if (columns && !cell.children.length && !cell.textContent.trim()) {
        mark(cell, 'folded')
      }
    }
    for (const row of rows) {
      if (row.cells.length !== columns) {
        continue
      }
      for (const cell of row.cells) {
        const label = header.cells[cell.cellIndex]?.textContent.trim()
        if (label) {
          mark(cell, 'column', label)
        }
      }
    }
  }
}

function curriculum(main: HTMLElement, editing: boolean, pageCode: string) {
  if (editing) {
    const diploma = pageCode.startsWith('cv_diplomes')
    mark(main, 'cv-editor')
    labelFields(main, {
      categorie: 'Catégorie',
      code: pageCode.startsWith('cv_distinctions') ? 'Distinction honorifique' : '',
      annee: 'Année',
      anneeDebut: 'Année de début',
      anneeFin: 'Année de fin',
      duree: 'Durée',
      resume: 'Résumé',
      adresseUrl: 'Adresse Internet',
      fileN: 'Document à joindre',
      codeType: diploma ? 'Type de diplôme' : 'Type de formation ou de compétence',
      description: 'Description',
      organisme: 'Organisme',
      libelleLangue: 'Nom de la langue',
      niveauLangue: 'Niveau de maîtrise de la langue',
      specialite: 'Spécialité',
      libelle: 'Libellé'
    })
    main.querySelector('select[name=categorie]')?.before(addition('span', 'category', 'Catégorie'))
    // Fallbacks when the prompt cell is empty.
    if (diploma) {
      labelControl(main.querySelector('select'), 'Type de diplôme')
    } else if (pageCode.startsWith('cv_activitesperso')) {
      labelControl(main.querySelector('textarea') ?? main.querySelector<HTMLInputElement>('input[type=text], input:not([type])'), 'Activité personnelle')
    }
    return
  }

  if (pageCode === 'cv_editer') {
    // V4 inserts spacer rows and trailing cells containing only a non-breaking space.
    for (const cell of main.querySelectorAll('table[border="1"] tr > td.cellule:last-child:not([width])')) {
      if (!cell.children.length && !cell.textContent.trim()) {
        mark(cell.previousElementSibling ? cell : cell.parentElement!, 'folded')
      }
    }
    // The preview has four columns whose original widths add up to 135%.
    const headings = ['Année', 'Libellé', 'Diplôme', 'Organisme']
    for (const row of main.querySelectorAll<HTMLTableRowElement>('tr:has(> td[width="7%"] + td[width="58%"])')) {
      if (row.cells.length === headings.length) {
        mark(row, 'cv-entry', 'preview')
        for (const cell of row.cells) {
          if (!cell.children.length && !cell.textContent.trim()) {
            mark(cell, 'cv-empty')
          }
          cell.prepend(addition('span', 'cv-label', headings[cell.cellIndex]))
        }
      }
    }
    return
  }

  // Keep the portal's forms and anchors in their cells. Copy the real column
  // headings to each diploma so the labels follow their values on mobile.
  for (const header of main.querySelectorAll<HTMLTableRowElement>('tr[bgcolor="#0000aa" i]')) {
    const table = header.closest('table')!
    if (header.cells.length !== 9 || !table.querySelector('img[src*="/formation" i]')) {
      continue
    }
    const rows = Array.from(table.rows).filter(row => row !== header)
    if (!rows.length || rows.some(row => row.cells.length !== header.cells.length)) {
      continue
    }
    mark(header, 'folded')
    const headings = Array.from(header.cells, cell => cell.textContent.trim())
    for (const row of rows) {
      mark(row, 'cv-entry', 'diploma')
      for (const cell of row.cells) {
        const label = headings[cell.cellIndex]
        if (!cell.children.length && !cell.textContent.trim()) {
          mark(cell, 'folded')
        } else if (label) {
          cell.prepend(addition('span', 'cv-label', label))
        }
      }
    }
  }

  const entries = Array.from(main.querySelectorAll<HTMLTableRowElement>('tr:has(> td:last-child > table img[src*="/pb_supprimer_" i])'))
  const trainings = entries.filter(row => row.cells.length === 6)
  const gaia = trainings.filter(row => row.bgColor.toLowerCase() === '#ffffdd')
  // A badge on every line says nothing: only show it when the list mixes both origins.
  const mixed = gaia.length > 0 && gaia.length < trainings.length
  for (const row of entries) {
    if (row.cells.length === 6) {
      mark(row, 'cv-entry', 'training')
      if (mixed && gaia.includes(row)) {
        row.cells[1]!.prepend(addition('span', 'gaia', 'Gaia'))
      }
    } else if (row.cells.length === 2) {
      mark(row, 'cv-entry', 'activity')
    }
  }
}

function notifications() {
  const form = document.querySelector('form[name=formmail]')
  const local = form?.querySelector<HTMLInputElement>('input[name=melracine]')
  const domain = form?.querySelector<HTMLInputElement>('input[name=meldomaine]')
  if (!form || !local || !domain) {
    return
  }
  labelControl(local, 'Adresse personnelle avant le @')
  labelControl(domain, 'Domaine de l’adresse personnelle après le @')
  if (!form.querySelector('h2')) {
    form.prepend(addition('h2', 'subtitle', 'Notifications par e-mail'))
  }
  const cell = local.closest('td')
  if (cell?.contains(domain) && cell.querySelector('a img[name=imgval]')) {
    mark(cell, 'email')
  }
}

function footer() {
  // V4 ends with the page code and the accessibility statement, both outside any landmark.
  landmark(document.querySelector('body > center:has(> p)'), 'contentinfo')
  const code = document.querySelector('body > table[bgcolor="#eeeeff" i]')
  if (code && !code.hasAttribute('aria-label') && !code.closest('[role=region], [role=contentinfo], footer')) {
    setAttr(code, 'role', 'region')
    setAttr(code, 'aria-label', 'Code de la page')
  }
  const original = document.querySelector('body > center > p')
  const text = original?.textContent?.trim().replace(/\s+/g, ' ')
  if (!original || original.children.length || !text || !/^Accessibilité du site\s*:\s*Non conforme\.?$/i.test(text)) {
    return
  }
  const note = addition('p', 'accessibility', 'Accessibilité du site\u00a0: Enfin conforme\u00a0!')
  note.title = `Clin d’œil de Better I-Prof. Mention d’origine\u00a0: «\u00a0${text}\u00a0».`
  note.setAttribute('aria-description', note.title)
  original.after(note)
  mark(original, 'folded')
}

function errorPage() {
  const image = document.querySelector<HTMLImageElement>('img[src*="/erreur.gif" i]')
  const table = image?.closest('table')
  const message = image?.closest('td')?.nextElementSibling
  if (!image || !table || !message?.querySelector('form a') || image.closest('a')) {
    return
  }
  mark(table, 'error')
  landmark(table.closest('td'), 'main')
  mark(image, 'image')
  const title = addition('h1', 'title', 'Une erreur est survenue')
  title.prepend(icon('warning'))
  message.prepend(title)
  const identity = document.querySelector('[data-bip-header] td[align="right" i]')
  if (identity && /^erreur rencontr/i.test(identity.textContent.trim())) {
    mark(identity, 'folded')
  }
}

// Notation tables may only have their caption and column headings.
function emptyTables(main: Element) {
  for (const table of main.querySelectorAll<HTMLTableElement>('table:has(> tbody > tr > td.cellule[colspan][bgcolor="#cfcfff" i])')) {
    const last = table.rows[table.rows.length - 1]
    if (!last || last.cells.length < 2 || Array.from(last.cells).some(cell => cell.bgColor.toLowerCase() !== '#330099')) {
      continue
    }
    const row = document.createElement('tr')
    const cell = row.insertCell()
    row.className = 'bip-empty'
    row.hidden = true // Printing keeps the original table.
    cell.colSpan = last.cells.length
    cell.textContent = 'Aucun enregistrement.'
    last.after(row)
    changes.push(() => row.remove())
  }
}

const mailActions = new Map([
  ['bc_recus.gif', 'Reçus'],
  ['bc_envoyes.gif', 'Envoyés'],
  ['bc_ecrire.gif', 'Écrire'],
  ['archive.gif', 'Archives']
])

const messageActions = new Map([
  ['g_repondre.gif', 'Répondre'],
  ['g_retour_l.gif', 'Retour à la liste'],
  ['g_imprimer.gif', 'Imprimer']
])

const archiveActions = new Map([
  ['precedent.gif', 'Précédent'],
  ['imprimer.gif', 'Imprimer'],
  ['suivant.gif', 'Suivant']
])

const serviceTitles: [RegExp, string][] = [
  [/\bSIAM\b|demande de mutation/i, 'Mutations'],
  [/mouvement spécifique/i, 'Mouvement spécifique'],
  // A corps promotion card also mentions "campagne de promotion": test it first.
  [/promotion de corps|liste d['’]aptitude/i, 'Promotion de corps'],
  [/promotion de grade|avancement de grade|campagnes? d['’]avancement/i, 'Promotion de grade'],
  [/campagne de promotion/i, 'Promotions'],
  [/\bSIAE\b|rendez-vous de carrière/i, 'Rendez-vous de carrière'],
  [/\bSIAT2?\b/i, 'Affectations en outre-mer'],
  [/concours/i, 'Concours'],
  [/\bGAIA\b|plan académique de formation/i, 'Formation continue'],
  [/\bSIAD\b/i, 'Détachement']
]

function serviceItem(image: HTMLImageElement) {
  const row = image.closest('tr')
  const cell = image.closest('td')
  // The SIAM row puts its <form> and hidden inputs between the two cells.
  const content = cell && row?.cells[cell.cellIndex + 1]
  if (!row || !content || row.hasAttribute('data-bip-service')) {
    return
  }
  mark(row, 'service')
  // V4's empty spacer rows would add a grid gap on each side of every card.
  for (const spacer of [row.previousElementSibling, row.nextElementSibling]) {
    if (spacer instanceof HTMLTableRowElement && !spacer.hasAttribute('data-bip-folded')
      && !spacer.textContent.trim() && !spacer.querySelector('img,input,select,textarea,a,form')) {
      mark(spacer, 'folded')
    }
  }
  // A follow-up row without an arrow, such as the career appointment guide, belongs to this card.
  const more = row.nextElementSibling
  if (more instanceof HTMLTableRowElement && more.cells.length === row.cells.length && more.textContent.trim()
    && !more.cells[0]!.textContent.trim() && !more.querySelector('img,form,h2,h3')) {
    mark(more, 'service-more')
  }
  const text = content.textContent.trim()
  const title = serviceTitles.find(([pattern]) => pattern.test(text))?.[1]
  if (title && !content.querySelector('h2,h3') && !text.startsWith(title)) {
    content.prepend(addition('h2', 'service-title', title))
  }
}

const dossierPanels = new Map([
  ['o_nouveaux_droits_a.gif', 'rights'],
  ['o_dossier_carriere_a.gif', 'career'],
  ['o_dossier_anciennete_a.gif', 'seniority'],
  ['o_consultation_rapports_inspection_a.gif', 'reports'],
  ['o_dossier_affectationdetachementjsp_a.gif', 'postings']
])

function disclosure(target: HTMLElement, label: string, style: string) {
  const button = document.createElement('button')
  button.type = 'button'
  button.hidden = true
  button.className = 'bip-' + style
  button.setAttribute('aria-expanded', 'false')
  button.setAttribute('aria-label', label)
  button.append(icon('chevron'))
  if (!target.id) {
    setAttr(target, 'id', 'bip-' + crypto.randomUUID())
  }
  button.setAttribute('aria-controls', target.id)
  changes.push(() => button.remove())
  return button
}

function compactNavigation() {
  const selector = '[data-bip-layout]:not([data-bip-dashboard]) [data-bip-nav], [data-bip-tabs]'
  for (const table of document.querySelectorAll<HTMLTableElement>(selector)) {
    const nav = table.hasAttribute('data-bip-nav')
    const current = table.querySelector('.bip-tab[aria-current]')?.textContent
    const label = nav ? 'Rubriques' : current || 'Onglets'
    // The visible text stays the current tab. Its name also says what the button opens.
    const button = disclosure(table, nav || !current ? label : `Onglet actuel\u00a0: ${current}`, 'disclosure')
    button.prepend(...nav ? [icon('menu')] : [], label)
    table.before(button)
    const events = new AbortController()
    const options = { signal: events.signal }
    changes.push(() => events.abort())
    button.addEventListener('click', () => {
      button.ariaExpanded = String(button.ariaExpanded !== 'true')
    })
    table.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && button.ariaExpanded === 'true') {
        button.ariaExpanded = 'false'
        button.focus()
      }
    }, options)
    document.addEventListener('click', (event) => {
      if (event.target instanceof Element && !button.contains(event.target) && !table.contains(event.target)
        && !event.target.closest('[data-bip-popup]')) {
        button.ariaExpanded = 'false'
      }
    }, options)
  }
}

// The dossier scripts position their menus at the old tab coordinates.
// Keep the site's hover handlers and use the tab's actual box after reflow.
function alignMenus() {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-bip-tabs] a:is([onmouseover*="popup("], [aria-controls^="menu"])'))
  const menus = Array.from(document.querySelectorAll<HTMLElement>('body > div[id^=menu]'))
    .filter(menu => /^menu\d+$/.test(menu.id) && menu.querySelector(':scope > a > div'))
  if (!links.length || links.length !== menus.length) {
    return
  }
  const events = new AbortController()
  changes.push(() => events.abort())
  for (const [index, menu] of menus.entries()) {
    const link = links[index]!
    const trigger = disclosure(menu, 'Sous-menu ' + link.textContent?.trim(), 'submenu')
    link.after(trigger)
    const position = () => {
      const box = link.getBoundingClientRect()
      const left = Math.max(8, Math.min(box.left, document.documentElement.clientWidth - menu.offsetWidth - 8))
      menu.style.setProperty('--bip-left', `${left + window.scrollX}px`)
      menu.style.setProperty('--bip-top', `${box.bottom + window.scrollY - 1}px`)
    }
    const options = { signal: events.signal }
    mark(menu, 'popup')
    const open = () => {
      position()
      menu.dataset.bipPopup = 'keyboard'
      trigger.ariaExpanded = 'true'
      menu.querySelector('a')?.focus()
    }
    trigger.addEventListener('click', open)
    if (link.getAttribute('href') === '#' && !link.hasAttribute('onclick')) {
      // These two V4 links only open menus. Keep a real navigation URL intact.
      link.addEventListener('click', (event) => {
        event.preventDefault()
        if (!event.detail || trigger.getClientRects().length || menu.dataset.bipPopup === 'closed') {
          open()
        }
      }, options)
    }
    link.addEventListener('mouseenter', () => {
      if (menu.dataset.bipPopup === 'closed') {
        menu.dataset.bipPopup = ''
      }
      position()
    }, options)
    link.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        open()
      }
    }, options)
    menu.addEventListener('focusout', (event) => {
      if (!(event.relatedTarget instanceof Node && menu.contains(event.relatedTarget))) {
        menu.dataset.bipPopup = ''
        trigger.ariaExpanded = 'false'
      }
    }, options)
    // V4 keeps its inline visibility while the pointer is over the tab.
    // Escape must also work if the user never moved focus into the menu.
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || getComputedStyle(menu).visibility !== 'visible') {
        return
      }
      if (menu.contains(document.activeElement)) {
        const target = trigger.getClientRects().length ? trigger : link
        target.focus()
      }
      menu.dataset.bipPopup = 'closed'
      trigger.ariaExpanded = 'false'
    }, options)
    changes.push(() => {
      menu.style.removeProperty('--bip-left')
      menu.style.removeProperty('--bip-top')
    })
  }
}

// Both folders share the same page code and identical toolbar images.
function currentFolder(toolbar: HTMLTableElement) {
  const main = toolbar.closest('[data-bip-main]')
  for (const heading of main?.querySelectorAll('td.infoMessages > b') ?? []) {
    const text = heading.textContent.trim()
    if (!/^(courrier|messages?)\b/i.test(text)) {
      continue
    }
    if (/\breçus?\b/i.test(text)) {
      return 'bc_recus.gif'
    }
    if (/(?:^|\s)(émis|envoyés?)(?:\s|:|$)/i.test(text)) {
      return 'bc_envoyes.gif'
    }
  }
}

// Each handler returns true when the image is its own, even if it leaves it unchanged.
function curriculumImage(image: HTMLImageElement, name: string) {
  if (!image.closest('[data-bip-main=cv]')) {
    return false
  }
  if (/^pb_supprimer_/.test(name)) {
    const label = caption(image) || 'Supprimer la référence'
    const remove = decorate(image, label, 'remove', 'trash')
    if (remove) {
      remove.title = label
    }
  } else if (/^formation[ic]\.gif$/.test(name)) {
    const initial = name === 'formationi.gif'
    const type = decorate(image, initial ? 'I' : 'C', 'training-type')
    if (type) {
      type.title = initial ? 'Formation initiale' : 'Formation continue'
    }
  } else if (name === 'carrejaune.jpg') {
    decorate(image, 'jaune', 'gaia-key')
  } else if (name === 'b_imprimertel.gif' && image.closest('a')) {
    decorate(image, 'Éditer au format PDF', 'button')
  } else if (image.closest('[data-bip-cv-editor] a') && /^b_(valider|annuler)[_.]/.test(name)) {
    decorate(image, name.startsWith('b_valider') ? 'Valider' : 'Annuler', 'button')
  } else {
    return false
  }
  return true
}

function dossierImage(image: HTMLImageElement, name: string) {
  if (name === 'modifier.jpg' && image.closest('[data-bip-panel=rights] a')) {
    decorate(image, caption(image) || 'Modifier ma situation', 'button')
  } else if (name.startsWith('triangle_') && !caption(image)) {
    const link = image.closest('[data-bip-panel=postings] a')
    if (link && !link.hasAttribute('aria-label') && !link.textContent.trim()) {
      setAttr(link, 'aria-label', 'Afficher ou masquer les détails de l’affectation')
    }
    // The link now carries the name: its arrow image is decorative.
    if (link?.hasAttribute('aria-label') && !image.hasAttribute('alt')) {
      setAttr(image, 'alt', '')
    }
  } else {
    return false
  }
  return true
}

function mailImage(image: HTMLImageElement, name: string, toolbar?: HTMLTableElement | null, folder?: string) {
  const action = mailActions.get(name)
  const messageAction = messageActions.get(name)
  const archiveAction = archiveActions.get(name)
  if (archiveAction && image.closest('[data-bip-archive-detail] a')) {
    decorate(image, archiveAction, 'button')
  } else if (/^g_retour_l\.(gif|jpg)$/.test(name) && image.closest('[data-bip-archives] a')) {
    decorate(image, image.closest('[data-bip-archive-detail]') ? 'Retour aux archives' : 'Retour à la liste', 'button')
  } else if (image.closest('[data-bip-compose] a') && /^e_(envoyer|annuler)\./.test(name)) {
    decorate(image, name.startsWith('e_envoyer') ? 'Envoyer' : 'Annuler', 'button')
  } else if (messageAction && image.closest('[data-bip-message] a')) {
    decorate(image, messageAction, 'button')
  } else if (action && toolbar?.contains(image) && image.closest('a')) {
    const compose = name === 'bc_ecrire.gif'
    const link = decorate(image, action, compose ? 'button' : 'tab', compose ? 'pencil' : undefined)?.closest('a')
    if (link && name === folder && !link.hasAttribute('aria-current')) {
      setAttr(link, 'aria-current', 'page')
    }
  } else {
    return false
  }
  return true
}

// Spacers, tab images, image buttons and arrows look alike in every section.
function sharedImage(image: HTMLImageElement, name: string) {
  if (/^o_bord|^logoIprofV4|^c_top_c\.|^(vide|transparent)\.gif$/i.test(name)
    && !image.closest('a') && !image.hasAttribute('onclick') && !caption(image)) {
    mark(image, 'image')
  } else if (/^o_/i.test(image.name) || /^o_.*_[ai]\.gif/i.test(name)) {
    const tab = decorate(image, caption(image), 'tab')
    const tabs = tab && image.closest('table')
    if (tabs && !tabs.hasAttribute('data-bip-tabs')) {
      mark(tabs, 'tabs')
    }
    if (tab && /_a\.gif/i.test(name)) {
      tab.setAttribute('aria-current', 'page')
    }
  } else if ((/^(b|bc|pb|g)_/.test(name) || name === 'impression_grand_bouton.jpg') && image.closest('a')) {
    const fallback = /^b_valider(_\w+)?\./.test(name) ? 'Valider' : ''
    const label = name === 'impression_grand_bouton.jpg' ? 'Imprimer' : caption(image) || fallback
    decorate(image, label, 'button', name.startsWith('b_ajouter_') ? 'plus' : undefined)
  } else if (/^fleche\.(gif|jpg)/.test(name) && !image.closest('a') && !caption(image)) {
    decorate(image, '›', 'bullet')?.setAttribute('aria-hidden', 'true')
    if (image.closest('[data-bip-main=services]')) {
      serviceItem(image)
    }
  }
}

function controls() {
  notifications()
  const toolbar = document.querySelector('[data-bip-main=courrier]:not([data-bip-compose]) .sousMenuCourrier')?.closest('table')
  const folder = toolbar ? currentFolder(toolbar) : undefined
  if (toolbar) {
    mark(toolbar, 'mailbar')
    labelControl(toolbar.querySelector<HTMLSelectElement>('select[name=codeThemeEnCours]'), 'Choix du thème')
  }
  for (const input of document.querySelectorAll<HTMLInputElement>('input[type=image][alt]:enabled:not([data-bip-home], [hidden])')) {
    if (/^(valider|ok|envoyer|enregistrer|suivant|retour|annuler)$/i.test(input.alt.trim()) && input.getClientRects().length) {
      imageButton(input, 'submit', input.alt.trim())
    }
  }
  for (const image of document.querySelectorAll<HTMLImageElement>('img:not([data-bip-image])')) {
    const name = filename(image)
    const panel = dossierPanels.get(name)
    const main = panel && image.closest('[data-bip-main]')
    if (main) {
      mark(main, 'panel', panel)
    }
    if (!curriculumImage(image, name) && !dossierImage(image, name) && !mailImage(image, name, toolbar, folder)) {
      sharedImage(image, name)
    }
  }
  const career = document.querySelector('[data-bip-panel=career]')
  if (career) {
    emptyTables(career)
  }
  // The reports page jumps from the page title to an h3.
  for (const heading of document.querySelectorAll('[data-bip-panel=reports]:not(:has(h2)) h3:not([aria-level])')) {
    setAttr(heading, 'aria-level', '2')
  }
}

function restore() {
  // Last in, first out: an attribute set twice gets its original value back.
  for (const undo of changes.splice(0).reverse()) {
    undo()
  }
  delete document.documentElement.dataset.bip
}

export function enhance({ enabled, theme }: Preferences) {
  if (!enabled) {
    restore()
    return
  }
  const root = document.documentElement
  if (root.dataset.bip) {
    root.dataset.bip = theme
    return
  }
  const menu = document.querySelector('a.asection')?.closest<HTMLTableElement>('table.bandeau')
    ?? document.querySelector<HTMLTableElement>('td[width^="160"] table.bandeau:has(img[alt])')
  if ((!menu && !document.querySelector('form[name=bandeauTop],table.bandeau input[name=presentation]'))
    || document.querySelector('input[type=password]')) {
    return
  }

  try {
    favicon()
    // V4 never declares its language. Screen readers and CSS hyphenation need it.
    if (!root.lang) {
      setAttr(root, 'lang', 'fr')
    }
    header()
    const footerText = document.querySelector('body > table[bgcolor="#eeeeff" i]')?.textContent ?? ''
    // "Code page : CourrierE_Archive. Version..." becomes "courriere_archive".
    const pageCode = /\bCode\s+page\s*:\s*(\w+)/i.exec(footerText)?.[1]?.toLowerCase() ?? ''
    if (menu) {
      mainMenu(menu, pageCode)
    } else {
      errorPage()
    }
    controls()
    pageTitle(pageCode)
    footer()
    root.dataset.bip = theme
    compactNavigation()
    alignMenus()
    if (!document.querySelector('meta[name=viewport]')) {
      const viewport = document.createElement('meta')
      viewport.name = 'viewport'
      viewport.content = 'width=device-width, initial-scale=1'
      document.head.append(viewport)
      changes.push(() => viewport.remove())
    }
  } catch (error) {
    restore()
    console.warn('Better I-Prof', error)
  }
}
