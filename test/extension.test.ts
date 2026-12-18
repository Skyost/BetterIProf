import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'
import axe from 'axe-core'
import { unzipSync } from 'fflate'
import { chromium, type Page } from 'playwright'
import { fixture } from '../demo/fixture.ts'
import { isNewer } from '../extension/updates.ts'

const normandie = 'https://bv.ac-normandie.fr/iprof/ServletIprof'
const targets = ['chrome', 'firefox', 'chrome-store', 'firefox-store']

test('release versions are compared numerically, not alphabetically', () => {
  assert.ok(isNewer('1.10.0', '1.9.9'))
  assert.ok(isNewer('2.0.0', '1.10.0'))
  assert.ok(isNewer('1.2.10', '1.2.9'))
  assert.equal(isNewer('1.2.3', '1.2.3'), false)
  assert.equal(isNewer('1.2.12', '1.3.0'), false)
})

test('each ZIP is loadable from its root and contains only the extension', () => {
  for (const browser of targets) {
    const archive = unzipSync(readFileSync(`dist/better-i-prof-${browser}.zip`))
    const manifest = JSON.parse(new TextDecoder().decode(archive['manifest.json']))
    assert.equal(manifest.manifest_version, 3)
    assert.equal(manifest.default_locale, 'fr')
    assert.equal(manifest.name, '__MSG_extensionName__')
    assert.equal(manifest.description, '__MSG_extensionDescription__')
    assert.equal(manifest.action.default_title, manifest.name)
    assert.ok(readFileSync('extension/_locales/fr/messages.json').equals(archive['_locales/fr/messages.json']!))
    assert.equal(manifest.action.default_popup, 'popup.html')
    assert.equal(manifest.action.default_area, browser.startsWith('firefox') ? 'menupanel' : undefined)
    assert.deepEqual(manifest.permissions, ['storage'])
    assert.equal(manifest.host_permissions, undefined)
    assert.equal(!!manifest.browser_specific_settings, browser.startsWith('firefox'))
    assert.equal(manifest.update_url, undefined)
    assert.equal(manifest.browser_specific_settings?.gecko.update_url, browser === 'firefox'
      ? 'https://forge.apps.education.fr/api/v4/projects/26044/releases/permalink/latest/downloads/updates.json'
      : undefined)
    const forge = !browser.endsWith('-store')
    assert.equal(new TextDecoder().decode(archive['popup.html']).includes('Vérifier sur La Forge'), forge)
    assert.equal(new TextDecoder().decode(archive['popup.js']).includes('forge.apps.education.fr'), forge)
    assert.equal(new TextDecoder().decode(archive['popup.css']).includes('.updates'), forge)
    for (const script of manifest.content_scripts) {
      for (const url of script.matches) {
        assert.match(url, /^https:\/\/(?:\*\.ac-[a-z-]+\.fr|iprof\.adc\.education\.fr)\/iprof\/\*$/)
      }
    }
    for (const name of Object.keys(archive)) {
      assert.doesNotMatch(name, /demo|\.ts$|\.scss$|\.map$/)
      assert.ok(readFileSync(`dist/${browser}/${name}`).equals(archive[name]!))
    }
  }
})

test('all extensions and the offline demo include the project and font licenses', () => {
  const notices = {
    'LICENSE.txt': readFileSync('LICENSE'),
    'DM-Sans-LICENSE.txt': readFileSync('node_modules/@fontsource-variable/dm-sans/LICENSE')
  }
  const demo = readFileSync('dist/demo.html', 'utf8')
  for (const browser of targets) {
    const archive = unzipSync(readFileSync(`dist/better-i-prof-${browser}.zip`))
    for (const [name, notice] of Object.entries(notices)) {
      assert.ok(notice.equals(archive[name]!), `${browser}/${name}`)
      assert.ok(demo.includes(notice.toString()), name)
    }
  }
})

async function audit(page: Page) {
  // A theme change fades the backgrounds. Measure the final colours.
  await page.evaluate(() => document.getAnimations().forEach(animation => animation.finish()))
  await page.evaluate(axe.source)
  const issues = await page.evaluate(async () => (await axe.run()).violations.map(issue => ({
    id: issue.id,
    reason: issue.nodes[0]?.failureSummary
  })))
  assert.deepEqual(issues, [])
}

async function assertFits(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  const overflow = await page.evaluate(() => document.scrollingElement!.scrollWidth - window.innerWidth)
  assert.ok(overflow <= 1, `Page overflows by ${overflow}px`)
}

async function loadExtension(target: string) {
  const chromePath = resolve('dist', target)
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    args: [`--disable-extensions-except=${chromePath}`, `--load-extension=${chromePath}`],
    headless: true
  })
  context.setDefaultTimeout(5000)
  // Chrome derives its unpacked ID from the absolute path.
  const source = process.platform === 'win32' ? Buffer.from(chromePath, 'utf16le') : chromePath
  const id = createHash('sha256').update(source).digest('hex').slice(0, 32)
    .replace(/./g, digit => String.fromCharCode(97 + parseInt(digit, 16)))
  return { context, popupUrl: `chrome-extension://${id}/popup.html` }
}

test('Store popup keeps settings without an update section or network requests', async (t) => {
  const { context, popupUrl } = await loadExtension('chrome-store')
  t.after(() => context.close())
  const popup = await context.newPage()
  const problems: string[] = []
  popup.on('pageerror', error => problems.push(error.message))
  await popup.route(/^https?:/, (route) => {
    problems.push(route.request().url())
    return route.abort()
  })
  await popup.goto(popupUrl)
  await popup.locator('#enabled:enabled').waitFor()
  const manifest = await popup.evaluate(() => chrome.runtime.getManifest())
  assert.equal(manifest.name, 'Better I-Prof')
  assert.match(manifest.description ?? '', /^Un coup de crayon sur I-Prof\./)
  assert.equal(manifest.action?.default_title, manifest.name)
  assert.equal(await popup.locator('.updates, #check-updates, #release').count(), 0)
  await audit(popup)
  await popup.getByRole('switch').press('Space')
  await popup.locator('fieldset:disabled').waitFor()
  await popup.reload()
  await popup.locator('#enabled:enabled').waitFor()
  assert.equal(await popup.getByRole('switch').isChecked(), false)
  assert.deepEqual(problems, [])
})

test('loaded Chromium extension on intercepted I-Prof pages', async (t) => {
  const { context, popupUrl } = await loadExtension('chrome')
  t.after(() => context.close())
  const page = await context.newPage()
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  // All requests are answered locally, including the academic domain.
  let html = fixture('accueil')
  let doctype = '<!doctype html>'
  let head = ''
  const icons = page.locator('head link[rel~="icon" i]')
  await page.route('**/*', route => route.fulfill({
    contentType: 'text/html;charset=utf-8',
    body: `${doctype}<html lang="fr"><head><title>IProf V4</title>${head}</head><body>${html}</body></html>`
  }))

  const popup = await context.newPage()
  popup.on('pageerror', error => errors.push(error.message))
  const requests: string[] = []
  let releases: object = [{ tag_name: 'v999.0.0', _links: { self: 'https://example.org/' } }]
  let httpStatus = 200
  await popup.route(/^https?:/, (route) => {
    requests.push(route.request().url())
    if (!httpStatus) {
      return route.abort('internetdisconnected')
    }
    return route.fulfill({ status: httpStatus, headers: { 'Access-Control-Allow-Origin': '*' }, json: releases })
  })
  await popup.goto(popupUrl)
  const toggle = popup.getByRole('switch', { name: 'Habillage moderne' })
  const dark = popup.getByRole('radio', { name: 'Sombre' })
  await popup.locator('#enabled:enabled').waitFor()
  assert.ok(await toggle.isChecked())
  await audit(popup)

  await t.test('an earlier save cannot undo a newer theme selection', async (t) => {
    const settings = await context.newPage()
    t.after(() => settings.close())
    await settings.goto(popupUrl)
    await settings.locator('#enabled:enabled').waitFor()
    const finish = await settings.evaluateHandle(() => {
      // Keep the second write pending while the first one returns the light theme.
      let theme = 'system'
      let resume!: () => void
      const pending = new Promise<void>((resolve) => {
        resume = resolve
      })
      Object.assign(chrome.storage.local, {
        async set(change: { theme: string }) {
          if (change.theme === 'dark') {
            await pending
          }
          theme = change.theme
        },
        async get() {
          return { enabled: true, theme }
        }
      })
      document.querySelector<HTMLInputElement>('input[value="light"]')!.click()
      document.querySelector<HTMLInputElement>('input[value="dark"]')!.click()
      return resume
    })
    const selected = settings.getByRole('radio', { name: 'Sombre' })
    assert.ok(await selected.isChecked())
    await finish.evaluate(resume => resume())
    await settings.locator('html[data-bip="dark"]').waitFor()
    assert.ok(await selected.isChecked())
  })

  await t.test('only a manual check queries La Forge and only a newer stable release gets a link', async () => {
    const installed = await popup.evaluate(() => chrome.runtime.getManifest().version)
    assert.equal(await popup.locator('#version').textContent(), installed)
    assert.deepEqual(requests, [])
    const check = popup.getByRole('button', { name: 'Vérifier sur La Forge' })
    const link = popup.locator('#release')
    const result = popup.locator('#update-status')
    async function verify() {
      await check.click()
      await popup.locator('#check-updates:enabled').waitFor()
      return result.innerText()
    }
    assert.equal(await verify(), 'La version 999.0.0 est disponible.')
    assert.deepEqual(requests, ['https://forge.apps.education.fr/api/v4/projects/26044/releases?per_page=20'])
    assert.ok(await link.isVisible())
    assert.equal(await link.getAttribute('href'), 'https://forge.apps.education.fr/hdelaunay/better-iprof/-/releases/v999.0.0')
    await audit(popup)
    releases = [{ tag_name: 'v999.0.0-rc.1' }, { tag_name: 'v999.0.0', upcoming_release: true }, { tag_name: installed }]
    assert.equal(await verify(), 'Better I-Prof est à jour.')
    assert.ok(await link.isHidden())
    for (releases of [[], [{ tag_name: 'v999.0.0-rc.1' }], [{ tag_name: 'v999.0.0', upcoming_release: true }]]) {
      assert.match(await verify(), /Aucune version stable/)
      assert.ok(await link.isHidden())
    }
    releases = {}
    assert.match(await verify(), /Vérification impossible/)
    httpStatus = 403
    assert.match(await verify(), /Vérification impossible/)
    httpStatus = 0
    assert.match(await verify(), /Vérification impossible/)
    assert.ok(await toggle.isChecked())
  })

  await t.test('no changes outside I-Prof, on login pages or without V4 markup', async () => {
    for (const address of ['https://bv.ac-normandie.fr/arena/', 'https://example.org/iprof/ServletIprof', 'https://bv.ac-normandie.fr/iprofessionnel/']) {
      await page.goto(address)
      assert.equal(await page.locator('[data-bip]').count(), 0)
    }
    for (html of ['<p>Portail</p>', '<input type="password">' + fixture('accueil')]) {
      await page.goto(normandie)
      assert.equal(await page.locator('[data-bip]').count(), 0)
      assert.equal(await icons.count(), 0)
      assert.equal(await page.title(), 'IProf V4')
    }
  })

  await t.test('tab titles distinguish V4 subpages sharing an active tab', async () => {
    for (const [code, label] of Object.entries({
      Dossier_Carriere_CorpsGradeEch: 'Carrière',
      Dossier_Carriere_Notation: 'Notation',
      Dossier_Carriere_PositionConge: 'Positions et congés',
      Dossier_Carriere_ModaliteService: 'Modalités de service',
      Consultation_Rapports_Inspection: 'Rapports d’inspection',
      Anciens_Rapports_Inspection: 'Anciens rapports d’inspection'
    })) {
      html = fixture(code.includes('Rapports') ? 'rapports' : 'carriere').replace(/Code page : \w+/, `Code page : ${code}`)
      await page.goto(normandie)
      await page.locator('html[data-bip]').waitFor()
      assert.equal(await page.title(), `${label} | I-Prof`)
    }
  })

  await t.test('tab icon replaces V4 shortcuts and restores all original variants', async () => {
    html = fixture('accueil')
    head = '<link rel="shortcut icon" href="/v4.ico"><link rel="icon" sizes="32x32" href="/v4.png">'
      + '<link rel="apple-touch-icon" href="/touch.png">'
    await page.goto(normandie)
    await page.locator('[data-bip-dashboard]').waitFor()
    assert.equal(await page.title(), 'Accueil | I-Prof')
    assert.equal(await icons.count(), 1)
    assert.match(await icons.getAttribute('href') ?? '', /^data:image\/svg\+xml/)
    await icons.evaluate(async (link: HTMLLinkElement) => {
      const image = new Image()
      image.src = link.href
      await image.decode()
    })
    assert.equal(await page.locator('link[rel=apple-touch-icon]').getAttribute('href'), '/touch.png')
    await toggle.click()
    await page.locator('html[data-bip]').waitFor({ state: 'detached' })
    assert.equal(await page.title(), 'IProf V4')
    assert.equal(await page.locator('head link').evaluateAll(links => links.map(link => link.outerHTML).join('')), head)
    await toggle.click()
    await page.locator('[data-bip-dashboard]').waitFor()
    assert.equal(await page.title(), 'Accueil | I-Prof')
    assert.equal(await icons.count(), 1)
    head = ''
  })

  await t.test('home, keyboard navigation, print and live preferences without losing edits', async () => {
    html = fixture('accueil')
    await page.goto(normandie)
    await page.locator('[data-bip-dashboard]').waitFor()
    assert.equal(await page.locator('.bip-description').count(), 6)
    assert.equal(await page.locator('.bip-version').innerText(), 'v5')
    assert.equal(await page.locator('.bip-banner').innerText(), 'Votre espace carrière')
    const note = page.locator('.bip-accessibility')
    assert.equal((await note.innerText()).replace(/\s/g, ' '), 'Accessibilité du site : Enfin conforme !')
    assert.match(await note.getAttribute('title') ?? '', /Non conforme/)
    const buttons = await page.locator('.bip-utility').evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().top))
    assert.equal(buttons.length, 2)
    assert.equal(buttons[0], buttons[1])
    await audit(page)
    await page.bringToFront()
    for (const name of ['Accueil I-Prof', 'Quitter', 'Aide', 'Votre Courrier', 'Votre Dossier', 'Vos Perspectives', 'Votre Curriculum Vitae', 'Vos Services', 'Les guides', 'Adresse personnelle', 'Domaine de l’adresse', 'Valider']) {
      await page.keyboard.press('Tab')
      const focus = page.locator(':focus')
      assert.match(await focus.ariaSnapshot(), new RegExp(name))
      const outlined = await focus.evaluate((el) => {
        const target = el.matches('[data-bip-home]') ? el.previousElementSibling! : el
        return getComputedStyle(target).outlineStyle !== 'none'
      })
      assert.ok(outlined, name)
    }
    await page.emulateMedia({ media: 'print' })
    assert.equal(await note.isVisible(), false)
    assert.ok(await page.getByText('Accessibilité du site : Non conforme').isVisible())
    assert.equal(await page.locator('.bip-banner').isVisible(), false)
    assert.equal(await page.locator('.asection img:visible').count(), 6)
    await page.emulateMedia({ media: 'screen' })

    const email = page.locator('#email')
    const link = page.locator('.asection').first()
    await email.fill('test')
    await link.evaluate(el => el.addEventListener('click', (event) => {
      event.preventDefault()
      el.setAttribute('data-clicked', 'yes')
    }))
    await popup.bringToFront()
    await toggle.focus()
    await popup.keyboard.press('Tab')
    await popup.keyboard.press('ArrowRight')
    await popup.keyboard.press('ArrowRight')
    assert.ok(await dark.isChecked())
    await page.locator('html[data-bip="dark"]').waitFor()
    assert.equal(await icons.count(), 1)
    await audit(popup)
    await audit(page)
    await toggle.click()
    await page.locator('html[data-bip]').waitFor({ state: 'detached' })
    assert.equal(await note.count(), 0)
    assert.equal(await icons.count(), 0)
    assert.ok(await page.getByText('Accessibilité du site : Non conforme').isVisible())
    assert.equal(await page.locator('[data-bip-image], .bip-section, .bip-banner, [data-bip-folded]').count(), 0)
    assert.equal(await email.inputValue(), 'test')
    assert.equal(await page.locator('.asection img:visible').count(), 6)
    await toggle.click()
    await page.locator('html[data-bip="dark"]').waitFor()
    assert.equal(await page.locator('.bip-section').count(), 6)
    assert.equal(await email.inputValue(), 'test')
    await link.click()
    assert.equal(await link.getAttribute('data-clicked'), 'yes')
    await popup.reload()
    await popup.locator('#enabled:enabled').waitFor()
    assert.ok(await dark.isChecked())
  })

  await t.test('fallback retains unexpected links and variable content', async () => {
    html = fixture('accueil')
      .replace('Échangez', '<a href="#info">Information</a> Échangez')
      .replace('Non conforme', '<a href="#conformite">Non conforme</a>')
    await page.goto(normandie)
    await page.locator('.bip-banner').waitFor()
    assert.equal(await page.locator('[data-bip-folded]').count(), 0)
    assert.ok(await page.getByText('Information', { exact: true }).isVisible())
    assert.ok(await page.getByRole('link', { name: 'Non conforme' }).isVisible())
    assert.equal(await page.locator('.asection:visible').count(), 6)
  })

  await t.test('V4 uses the same alt text for all six selected sections', async () => {
    const titles = {
      courrier: 'Votre Courrier',
      dossier: 'Votre Dossier',
      perspectives: 'Vos Perspectives',
      cv: 'Votre Curriculum Vitae',
      services: 'Vos Services',
      guides: 'Les guides'
    }
    for (const [section, title] of Object.entries(titles)) {
      html = fixture(section)
      await page.goto(normandie)
      await page.locator('.bip-title').waitFor()
      assert.equal(await page.locator('.bip-title').innerText(), title)
      assert.equal(await page.locator('.bip-section[aria-current]').innerText(), title)
    }
  })

  await t.test('dossier menu follows its tab and returns keyboard focus on Escape', async () => {
    html = fixture('dossier').replace('href="#carriere"', 'href="#carriere" onmouseover="void 0 /* popup() */"')
      + '<div id="menu1" style="position:absolute;visibility:hidden;left:362px;top:110px"><a href="#grade"><div>Grade</div></a></div>'
    await page.goto(normandie)
    const tab = page.getByRole('link', { name: 'Carrière' })
    await tab.press('ArrowDown')
    const menu = page.locator('#menu1')
    assert.ok(await menu.isVisible())
    const anchor = await tab.boundingBox()
    const panel = await menu.boundingBox()
    assert.ok(panel && anchor && Math.abs(panel.y - anchor.y - anchor.height) <= 2)
    await page.keyboard.press('Escape')
    assert.ok(await menu.isHidden())
    assert.ok(await tab.evaluate(node => node === document.activeElement))

    await page.setViewportSize({ width: 320, height: 680 })
    const navigation = page.getByRole('button', { name: 'Rubriques' })
    const tabs = page.getByRole('button', { name: 'Synthèse' })
    assert.ok(await tab.isHidden())
    await navigation.click()
    assert.equal(await page.locator('.bip-section:visible').count(), 6)
    await tabs.click()
    assert.equal(await navigation.getAttribute('aria-expanded'), 'false')
    assert.ok(await tab.isVisible())
    const trigger = page.getByRole('button', { name: 'Sous-menu Carrière' })
    await trigger.click()
    const box = await menu.boundingBox()
    assert.ok(box && box.x >= 0 && box.x + box.width <= 320)
    await page.keyboard.press('Escape')
    assert.ok(await trigger.evaluate(node => node === document.activeElement))
    await page.keyboard.press('Escape')
    assert.ok(await tab.isHidden())
    await page.setViewportSize({ width: 1280, height: 940 })
    assert.ok(await tab.isVisible())
    assert.ok(await navigation.isHidden())
  })

  await t.test('postings use the direction set by the original disclosure image', async () => {
    html = fixture('affectation')
    await page.goto(normandie)
    // The portal opens the current posting and folds its occupation.
    const arrows = page.getByRole('link', { name: 'Afficher ou masquer les détails de l’affectation' })
    await arrows.first().waitFor()
    assert.equal(await arrows.count(), 2)
    const [open, folded] = [arrows.nth(0).locator('img'), arrows.nth(1).locator('img')]
    assert.notEqual(await open.evaluate(el => getComputedStyle(el).transform), 'none')
    assert.equal(await folded.evaluate(el => getComputedStyle(el).transform), 'none')
    // The portal's script swaps the image: the arrow follows it.
    await folded.evaluate(el => el.setAttribute('src', el.getAttribute('src')!.replace('triangle_droite', 'triangle_bas')))
    await page.waitForFunction(() => getComputedStyle(document.querySelectorAll('#lien-occ-0 img')[0]!).transform !== 'none')
    assert.equal(await arrows.nth(1).getAttribute('href'), '#affectation')
  })

  await t.test('V4 author styles stay readable in the inbox and dossier on small screens', async () => {
    head = '<style>.asection,.sousMenuCourrier{background:#6666ff;color:white}.texteSouligne{text-decoration:underline}</style>'
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 850 })
      for (const section of ['courrier', 'droits', 'anciennete', 'rapports']) {
        html = fixture(section)
        await page.goto(normandie)
        await page.locator('[data-bip-main]').waitFor()
        if (width === 320) {
          await page.getByRole('button', { name: 'Rubriques' }).click()
        }
        const backgrounds = await page.locator('.asection, .sousMenuCourrier, [bgcolor="#330099"], [bgcolor="#AFAFFF"]').evaluateAll(
          elements => elements.map(el => getComputedStyle(el).backgroundColor)
        )
        for (const color of ['rgb(102, 102, 255)', 'rgb(51, 0, 153)', 'rgb(175, 175, 255)']) {
          assert.ok(!backgrounds.includes(color), section)
        }
        if (section === 'droits') {
          assert.ok(await page.getByRole('link', { name: 'Modifier ma situation' }).isVisible())
        }
        await assertFits(page)
        assert.ok(await page.locator('[data-bip-main]').evaluate(el => el.scrollWidth <= el.clientWidth + 1))
      }
    }
    head = ''
  })

  await t.test('Perspectives tabs share the same heading and text layout across V4 table variants', async (t) => {
    const viewport = page.viewportSize()!
    t.after(async () => {
      head = ''
      await page.setViewportSize(viewport)
    })
    head = '<style>.info2{color:#002f2f;font-size:12px}.lienInfo{color:#6666ff;font-size:12px}</style>'
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 900 })
      let reference
      for (const section of ['promotions', 'autres-affectations', 'autres-parcours']) {
        html = fixture(section)
        await page.goto(normandie)
        await page.locator('[data-bip-main=perspectives]').waitFor()
        await assertFits(page)
        const layout = await page.locator('[data-bip-main] td > b').evaluate((heading) => {
          const title = heading.parentElement!
          const body = title.nextElementSibling ?? title.parentElement!.nextElementSibling!.firstElementChild!
          const style = (cell: Element) => {
            const { x, width } = cell.getBoundingClientRect()
            const { color, backgroundColor, padding, fontSize, lineHeight } = getComputedStyle(cell)
            return { x, width, color, backgroundColor, padding, fontSize, lineHeight }
          }
          // A long heading can wrap on mobile. Compare the gap below it.
          const { top, bottom } = title.getBoundingClientRect()
          return { title: style(title), body: style(body), top, gap: body.getBoundingClientRect().top - bottom }
        })
        assert.notEqual(layout.title.backgroundColor, layout.body.backgroundColor)
        assert.equal(layout.title.x, layout.body.x)
        assert.equal(layout.title.width, layout.body.width)
        reference ??= layout
        assert.deepEqual(layout, reference, section)
        if (section === 'promotions') {
          assert.ok(await page.getByRole('link', { name: 'Imprimer' }).isVisible())
        } else {
          assert.equal(await page.locator('a.lienInfo:visible').count(), section === 'autres-affectations' ? 4 : 3)
        }
      }
      // A single-row table is content, not a heading: it keeps the body colours.
      html = fixture('cessation')
      await page.goto(normandie)
      await page.locator('[data-bip-main=perspectives]').waitFor()
      await assertFits(page)
      const lone = await page.locator('[data-bip-main] table.info2 td').evaluate(cell => getComputedStyle(cell).backgroundColor)
      assert.equal(lone, reference!.body.backgroundColor)
    }
  })

  await t.test('CV entries retain their labels, actions and original print layout', async () => {
    html = fixture('diplomes')
    await page.goto(normandie)
    const entry = page.locator('[data-bip-cv-entry="diploma"]').first()
    await entry.waitFor()
    assert.equal(await page.locator('[data-bip-cv-entry="diploma"]').count(), 3)
    assert.deepEqual(await entry.locator('.bip-cv-label').allTextContents(), ['Type', 'Spécialité', 'Diplôme', 'Libellé', 'Année', 'Organisme'])
    const remove = entry.getByRole('link', { name: 'Supprimer la référence' })
    assert.equal(await remove.getAttribute('href'), '#retirer')
    await page.emulateMedia({ media: 'print' })
    assert.equal(await page.locator('.bip-cv-label:visible').count(), 0)
    assert.ok(await page.locator('tr[bgcolor="#0000AA"]').isVisible())
    await page.emulateMedia({ media: 'screen' })
  })

  await t.test('a training entry fills the six-column heading at every breakpoint', async (t) => {
    const viewport = page.viewportSize()!
    t.after(async () => {
      await page.emulateMedia({ media: 'screen' })
      await page.setViewportSize(viewport)
    })
    html = fixture('formations')
    await page.goto(normandie)
    // The Gaia badge only appears when the list mixes Gaia and other trainings.
    const entry = page.locator('[data-bip-cv-entry="training"]:has(.bip-gaia)')
    await entry.locator('.bip-gaia').waitFor()
    assert.equal(await page.locator('[data-bip-cv-entry="training"]').count(), 2)
    assert.equal(await page.locator('.bip-gaia').count(), 1)
    for (const width of [320, 640, 860, 1088, 1089, 1280]) {
      await page.setViewportSize({ width, height: 900 })
      await assertFits(page)
      const layout = await entry.evaluate((row) => {
        const title = row.closest('table')!.querySelector('td[colspan="6"]')!.getBoundingClientRect()
        const box = row.getBoundingClientRect()
        const cells = Array.from(row.querySelectorAll(':scope > td')).filter(cell => cell.clientWidth)
        const remove = row.querySelector('a')!.getBoundingClientRect()
        return {
          width: box.width,
          titleWidth: title.width,
          tableWidth: row.closest('table')!.clientWidth,
          fits: cells.every(cell => cell.scrollWidth <= cell.clientWidth + 1),
          actionInside: remove.right <= box.right && remove.left >= box.left
        }
      })
      assert.ok(Math.abs(layout.width - layout.titleWidth) <= 1, JSON.stringify({ width, layout }))
      assert.ok(layout.width >= layout.tableWidth - 1 && layout.fits && layout.actionInside, JSON.stringify({ width, layout }))
    }
    await page.emulateMedia({ media: 'print' })
    assert.equal(await entry.evaluate(row => getComputedStyle(row).display), 'table-row')
    assert.ok(await entry.locator('.bip-gaia').isHidden())
  })

  await t.test('CV form and mail detail avoid the home banner even with six active links', async () => {
    html = fixture('ajout-activite')
    await page.goto(normandie)
    const editor = page.locator('[data-bip-cv-editor]')
    await editor.waitFor()
    assert.equal(await page.locator('.bip-banner').count(), 0)
    const summary = page.locator('[name=resume]')
    await editor.getByRole('textbox', { name: 'Résumé' }).fill('Projet pédagogique')
    await toggle.click()
    await editor.waitFor({ state: 'detached' })
    assert.equal(await summary.inputValue(), 'Projet pédagogique')
    assert.equal(await summary.getAttribute('aria-label'), null)
    await toggle.click()
    await editor.waitFor()
    assert.equal(await summary.inputValue(), 'Projet pédagogique')
    html = fixture('message')
    await page.goto(normandie)
    const message = page.locator('[data-bip-message]')
    await message.waitFor()
    assert.equal(await page.locator('.bip-banner').count(), 0)
    assert.equal(await message.getByRole('link', { name: 'Retour à la liste' }).getAttribute('href'), '#courrier')
    assert.equal(await message.getByRole('link', { name: 'Répondre' }).getAttribute('href'), '#repondre')
    assert.ok(await message.locator('pre').isVisible())
    assert.ok(await message.locator('pre + font').isHidden())
  })

  await t.test('mail folders, compose and archive keep their navigation and native actions', async (t) => {
    const viewport = page.viewportSize()!
    t.after(() => page.setViewportSize(viewport))
    for (const [section, title] of Object.entries({ courrier: 'Reçus', envoyes: 'Envoyés' })) {
      html = fixture(section)
      await page.goto(normandie)
      assert.equal(await page.locator('[data-bip-mailbar] a[aria-current=page]').innerText(), title)
    }

    // Only replying is a primary action. Going back and printing are secondary buttons, not tabs.
    html = fixture('message')
    await page.goto(normandie)
    const reading = page.locator('[data-bip-message]')
    await reading.waitFor()
    assert.equal(await reading.locator('.bip-tab').count(), 0)
    assert.deepEqual(await reading.locator('.bip-button:not(.bip-secondary)').allInnerTexts(), ['Répondre'])
    assert.deepEqual(await reading.locator('.bip-button.bip-secondary').allInnerTexts(), ['Retour à la liste', 'Imprimer'])
    await page.setViewportSize({ width: 360, height: 900 })
    for (const button of await reading.locator('.bip-button').all()) {
      const box = await button.boundingBox()
      assert.ok(box && box.height < 50, 'one line per action')
    }
    await page.setViewportSize(viewport)
    // Restoring gives attributes back their original values instead of removing them.
    const code = page.locator('body > table[bgcolor="#eeeeff"]')
    assert.equal(await code.getAttribute('role'), 'region')
    await toggle.click()
    await reading.waitFor({ state: 'detached' })
    assert.equal(await code.getAttribute('role'), 'presentation')
    assert.equal(await code.getAttribute('aria-label'), null)
    await toggle.click()
    await reading.waitFor()

    html = fixture('ecrire')
    await page.goto(normandie)
    const composer = page.locator('[data-bip-compose]')
    await composer.waitFor()
    assert.equal(await page.locator('.bip-banner').count(), 0)
    assert.equal(await page.locator('.bip-section[aria-current]').innerText(), 'Votre Courrier')
    assert.equal(await composer.getByRole('link', { name: 'Envoyer' }).getAttribute('href'), '#valider')
    assert.equal(await composer.getByRole('link', { name: 'Annuler' }).getAttribute('href'), '#courrier')
    assert.deepEqual(await composer.locator('.bip-button.bip-secondary').allInnerTexts(), ['Annuler'])
    const subject = composer.getByRole('textbox', { name: 'Objet' })
    const message = composer.getByRole('textbox', { name: 'Message' })
    await subject.fill('Objet du brouillon')
    await message.fill('Texte à conserver')
    await composer.getByLabel('Pièce jointe').setInputFiles({ name: 'test.txt', mimeType: 'text/plain', buffer: Buffer.from('test') })
    await toggle.click()
    await composer.waitFor({ state: 'detached' })
    assert.equal(await page.locator('[name=corps]').getAttribute('aria-label'), null)
    assert.ok(await page.locator('img[src*="/e_envoyer"]').isVisible())
    await toggle.click()
    await composer.waitFor()
    assert.equal(await subject.inputValue(), 'Objet du brouillon')
    assert.equal(await message.inputValue(), 'Texte à conserver')
    assert.match(await composer.getByLabel('Pièce jointe').inputValue(), /test\.txt$/)
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 900 })
      const a = await subject.boundingBox()
      const b = await message.boundingBox()
      assert.ok(a && b && Math.abs(a.x - b.x) < 1 && Math.abs(a.width - b.width) < 1)
      // V4 spacer and hint rows share the table: the fields must still use the card's width.
      const card = await composer.boundingBox()
      assert.ok(card && a.width > card.width * 0.6, 'fields span the card')
      const hint = await composer.getByText('Vous pouvez joindre').boundingBox()
      assert.ok(hint && Math.abs(hint.x - a.x) < 2, 'hint aligned with the fields')
      await assertFits(page)
    }

    html = fixture('archives')
    await page.goto(normandie)
    const archives = page.locator('[data-bip-archives]')
    await archives.waitFor()
    assert.equal(await page.locator('.bip-banner').count(), 0)
    assert.equal(await archives.locator('th[aria-sort]').getAttribute('aria-sort'), 'ascending')
    assert.equal(await archives.getByRole('link', { name: 'Sujet – Tri décroissant' }).getAttribute('href'), '#archives')
    // Like V4: an attachment column without heading and a trailing empty heading.
    assert.equal(await archives.locator('td[data-bip-column]').count(), 10)
    assert.equal(await archives.locator('th[data-bip-folded]').count(), 1)
    await archives.getByLabel('Filtrer par texte').check()
    await archives.getByLabel('Texte recherché').fill('Affectation')
    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 900 })
      await assertFits(page)
      if (width > 1000) {
        const results = archives.locator('[data-bip-results]')
        const [attachment, subject] = await results.locator('tr:last-child > td').evaluateAll(cells => cells.map(cell => cell.getBoundingClientRect()))
        const row = await results.locator('tr:last-child').boundingBox()
        const table = await results.boundingBox()
        assert.ok(attachment && subject && attachment.width < 60 && subject.width > attachment.width * 2, 'columns sized by content')
        assert.ok(row && table && Math.abs(row.width - table.width) < 3, 'rows fill the table')
      }
      const heading = await archives.getByText('Archives de votre messagerie').boundingBox()
      assert.ok(heading && heading.height < 90 && heading.width > 145)
      assert.ok(await archives.evaluate(el => el.scrollWidth <= el.clientWidth + 1))
    }
    await toggle.click()
    await archives.waitFor({ state: 'detached' })
    assert.equal(await page.locator('[aria-sort],[data-bip-column]').count(), 0)
    assert.equal(await page.locator('[name=valTexte]').inputValue(), 'Affectation')
    await toggle.click()
    await archives.waitFor()
  })

  await t.test('replies keep drafts and archived messages keep all four navigation actions', async (t) => {
    const viewport = page.viewportSize()!
    t.after(() => page.setViewportSize(viewport))
    html = fixture('repondre')
    await page.goto(normandie)
    const reply = page.locator('[data-bip-compose]')
    await reply.waitFor()
    assert.equal(await page.locator('[data-bip-mailbar]').count(), 0)
    assert.equal(await reply.locator('.sousMenuCourrier b').last().innerText(), 'Carrière')
    assert.match(await reply.locator('.infoMessages').first().innerText(), /En réponse au message du.*12\/06\/2026/)
    assert.match(await reply.locator('.infoMessages').last().innerText(), /Affectation pour la rentrée/)
    assert.match(await reply.getByLabel('Objet').inputValue(), /^RE/)
    assert.ok(await reply.getByLabel('Pièce jointe').isVisible())
    assert.ok(await reply.locator('pre').isVisible())
    assert.deepEqual(await reply.locator('.bip-button').allInnerTexts(), ['Envoyer', 'Annuler'])
    await reply.getByLabel('Message').fill('Brouillon')
    await toggle.click()
    await reply.waitFor({ state: 'detached' })
    assert.equal(await page.locator('[name=corps]').getAttribute('aria-label'), null)
    await toggle.click()
    await reply.waitFor()
    assert.equal(await reply.getByLabel('Message').inputValue(), 'Brouillon')

    // The leaked HTML in some V4 replies is only redundant if it matches the quotation.
    html = fixture('repondre-formation')
    await page.goto(normandie)
    await reply.waitFor()
    const copies = page.getByText('La réunion de préparation', { exact: false })
    assert.equal(await copies.count(), 2)
    assert.ok(await copies.first().isHidden())
    assert.ok(await copies.last().isVisible())
    await toggle.click()
    await reply.waitFor({ state: 'detached' })
    assert.ok(await copies.first().isVisible())
    await toggle.click()
    await reply.waitFor()
    html = fixture('repondre-formation').replace('La réunion de préparation', 'Un autre texte')
    await page.goto(normandie)
    await reply.waitFor()
    assert.ok(await page.getByText('Un autre texte', { exact: false }).isVisible())

    html = fixture('archive-affectation')
    await page.goto(normandie)
    const detail = page.locator('[data-bip-archive-detail]')
    await detail.waitFor()
    assert.equal(await detail.getByRole('link', { name: 'Retour aux archives' }).getAttribute('href'), '#archives')
    assert.deepEqual(await detail.locator('.bip-button.bip-secondary').allInnerTexts(), ['Retour aux archives', 'Précédent', 'Imprimer', 'Suivant'])
    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 900 })
      await assertFits(page)
      assert.ok(await detail.evaluate(el => el.scrollWidth <= el.clientWidth + 1))
    }
    await toggle.click()
    await detail.waitFor({ state: 'detached' })
    assert.ok(await page.locator('img[src$="/suivant.gif"]').isVisible())
    await toggle.click()
    await detail.waitFor()
  })

  await t.test('CV diplomas fill the preview even with the three-column V4 legend', async (t) => {
    const viewport = page.viewportSize()!
    t.after(() => page.setViewportSize(viewport))
    html = fixture('edition')
    await page.goto(normandie)
    const entries = page.locator('[data-bip-cv-entry=preview]')
    const entry = entries.first()
    await entry.waitFor()
    assert.equal(await entries.count(), 3)
    const pdf = page.getByRole('link', { name: 'Éditer au format PDF', exact: true })
    assert.equal(await pdf.getAttribute('href'), '#imprimer')
    assert.equal(await pdf.innerText(), 'Éditer au format PDF')
    assert.deepEqual(await entry.locator('.bip-cv-label').allTextContents(), ['Année', 'Libellé', 'Diplôme', 'Organisme'])
    for (const [width, lines] of [[320, 4], [390, 4], [860, 2], [1090, 1], [1280, 1], [1536, 1]] as const) {
      await page.setViewportSize({ width, height: 900 })
      await assertFits(page)
      const preview = page.locator('[data-bip-main] table[border="1"]')
      const available = await preview.evaluate(el => el.getBoundingClientRect().width)
      const contact = preview.locator('tr:has(> td[width="65%"])')
      const contactWidth = await contact.evaluate(row => row.getBoundingClientRect().width)
      assert.ok(contactWidth >= available - 2, `${width}px: contact row ${contactWidth} of ${available}`)
      const rows = await entries.evaluateAll(elements => elements.map(el => el.getBoundingClientRect().width))
      assert.ok(rows.every(size => size >= available - 2), `${width}px: ${rows} of ${available}`)
      const cells = await entry.locator('td').evaluateAll(nodes => nodes.map(cell => ({
        width: cell.clientWidth,
        top: cell.getBoundingClientRect().top
      })))
      assert.ok(cells[0]!.width > 75 && cells.slice(1).every(cell => cell.width > 145), JSON.stringify(cells))
      assert.equal(new Set(cells.map(cell => cell.top)).size, lines)
      const emptyInstitution = entries.last().locator('[data-bip-cv-empty]')
      assert.equal(await emptyInstitution.evaluate(el => el.clientWidth > 0), lines === 1)
      assert.equal(await preview.locator('tr[data-bip-folded]:visible').count(), 0)
      const legend = preview.locator('td[colspan="3"]')
      assert.ok(await legend.evaluate(el => el.getBoundingClientRect().width) >= available - 2)
      assert.equal(await legend.locator('.bip-training-type:visible').count(), 2)
    }
    await page.emulateMedia({ media: 'print' })
    assert.equal(await entries.locator('.bip-cv-label:visible').count(), 0)
    assert.equal(await entry.evaluate(el => getComputedStyle(el).display), 'table-row')
    assert.ok(await page.locator('img[alt="Editer au format pdf"]').isVisible())
    await page.emulateMedia({ media: 'screen' })
    await toggle.click()
    await entries.first().waitFor({ state: 'detached' })
    assert.equal(await page.locator('[data-bip-cv-empty], .bip-cv-label').count(), 0)
    assert.equal(await page.getByRole('link', { name: 'Editer au format pdf', exact: true }).getAttribute('href'), '#imprimer')
    await toggle.click()
    await pdf.waitFor()
  })

  await t.test('CV fields use native labels where available and name unlabelled controls', async () => {
    html = fixture('ajout-formation').replace('name="organisme"', 'name="organisme" aria-label="Centre de formation"')
    await page.goto(normandie)
    const editor = page.locator('[data-bip-cv-editor]')
    await editor.waitFor()
    for (const label of ['Description', 'Centre de formation', 'Nom de la langue', 'Niveau de maîtrise de la langue', 'Type de formation ou de compétence']) {
      assert.ok(await editor.getByLabel(label, { exact: true }).isVisible(), label)
    }
    assert.deepEqual(await editor.locator('a').allTextContents(), ['Valider', 'Annuler'])
    html = fixture('ajout-diplome')
    await page.goto(normandie)
    await editor.waitFor()
    assert.ok(await editor.getByRole('combobox', { name: 'Diplôme' }).isVisible())
    assert.ok(await editor.getByRole('radio', { name: 'Continue' }).isVisible())
    html = fixture('ajout-personnel')
    await page.goto(normandie)
    await editor.waitFor()
    assert.ok(await editor.getByLabel('Activité personnelle').isVisible())
  })

  await t.test('error page keeps the portal message and its own recovery link', async () => {
    html = '<form name="bandeauTop"></form><table><tr><td><img src="/erreur.gif"></td>'
      + '<td><font color="red">Service indisponible</font><form><a href="#retour">Revenir</a></form></td></tr></table>'
    await page.goto(normandie)
    await page.locator('[data-bip-error]').waitFor()
    assert.equal(await page.title(), 'Une erreur est survenue | I-Prof')
    assert.ok(await page.getByText('Service indisponible').isVisible())
    await page.getByRole('link', { name: 'Revenir' }).click()
    assert.ok(page.url().endsWith('#retour'))
  })

  await t.test('sections retain their tabs, controls and native links', async () => {
    for (const section of ['dossier', 'courrier', 'services', 'ecrire']) {
      html = fixture(section)
      await page.goto(normandie)
      await page.locator('[data-bip="dark"]').waitFor()
      await audit(page)
      if (section === 'dossier') {
        assert.equal(await page.locator('.bip-tab[aria-current]').textContent(), 'Synthèse')
        await page.getByRole('link', { name: 'Carrière' }).click()
        assert.ok(page.url().endsWith('#carriere'))
      }
      if (section === 'services') {
        assert.equal(await page.locator('[data-bip-service]').count(), 9)
        assert.deepEqual(await page.locator('.bip-service-title').allTextContents(), [
          'Mutations',
          'Mouvement spécifique',
          'Promotion de grade',
          'Promotion de corps',
          'Rendez-vous de carrière',
          'Affectations en outre-mer',
          'Concours',
          'Formation continue',
          'Détachement'
        ])
        // V4's spacer rows between services must not widen the gap between cards.
        const gaps = await page.locator('table:has(> tbody > [data-bip-service]) > tbody').evaluate((body) => {
          const boxes = Array.from(body.children).filter(row => row.getClientRects().length).map(row => row.getBoundingClientRect())
          return boxes.slice(1).map((box, index) => box.top - boxes[index]!.bottom)
        })
        assert.equal(gaps.length, 10)
        assert.ok(gaps.every(gap => gap < 20), 'cards stay close')
        // A follow-up row without an arrow continues the card above it.
        const [card, more] = await page.locator('[data-bip-service]:has(+ [data-bip-service-more]), [data-bip-service-more]').evaluateAll(rows => rows.map(row => row.getBoundingClientRect()))
        assert.ok(card && more && Math.abs(more.top - card.bottom) < 1 && Math.abs(more.left - card.left) < 1 && Math.abs(more.width - card.width) < 1, 'one card')
        const [title, link] = await page.locator('[data-bip-service]:has(+ [data-bip-service-more]) .bip-service-title, [data-bip-service-more] a').evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().left))
        assert.ok(title !== undefined && link !== undefined && Math.abs(title - link) < 2, 'text aligned')
        assert.ok(await page.getByRole('heading', { name: 'Mutations' }).isVisible())
        assert.equal(await page.getByRole('link', { name: 'SIAM' }).getAttribute('href'), '#siam')
        assert.equal(await page.locator('[data-bip-service-more] a').getAttribute('href'), '#guide-rendez-vous')
      }
      if (section === 'courrier') {
        assert.deepEqual(await page.locator('[data-bip-mailbar] a').allTextContents(), ['Reçus', 'Écrire', 'Envoyés', 'Archives'])
        const subject = page.locator('a[href="#message"]')
        const underline = () => subject.evaluate(link => getComputedStyle(link).textDecorationLine)
        await page.locator('[data-bip-mailbar] a[aria-current]').hover()
        assert.equal(await underline(), 'none')
        await subject.hover()
        assert.equal(await underline(), 'underline')
        // V4 lists the themes alphabetically and opens on Carrière.
        assert.equal(await page.locator('select').inputValue(), 'Carrière')
        await page.locator('[name=codeThemeEnCours]').selectOption('Tous')
        assert.equal(await page.locator('select').inputValue(), 'Tous')
      }
    }
  })

  await t.test('quirks mode with spacer images and a native image submitter', async () => {
    doctype = ''
    const spacer = '<tr height="4"><td><img alt="" src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=#/vide.gif"></td></tr>'
    html = fixture('accueil')
      .replaceAll('role="presentation"', '')
      .replaceAll('<tr height="56px"><td align', spacer + '<tr height="56px"><td align')
      .replace(/<a href="#valider">.*?<\/a>/, '<input type="image" name="confirm" alt="Valider" src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=">')
    await page.goto(normandie)
    await page.locator('[data-bip-dashboard]').waitFor()
    assert.equal(await page.evaluate(() => document.compatMode), 'BackCompat')
    assert.equal(await page.locator('[data-bip-nav] tr:visible').count(), 6)
    const links = await page.locator('.asection').evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().top))
    assert.equal(new Set(links).size, 2)
    await page.evaluate(() => document.addEventListener('submit', (event) => {
      event.preventDefault()
      document.title = event.submitter?.getAttribute('name') ?? 'missing'
    }))
    await page.locator('.bip-submit').scrollIntoViewIfNeeded()
    const box = await page.locator('.bip-submit').boundingBox()
    assert.ok(box)
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    assert.equal(await page.title(), 'confirm')
    await assertFits(page)
  })
  assert.deepEqual(errors, [])
})

test('offline demo fits 320px and desktop sizes and never submits a form', async (t) => {
  const browser = await chromium.launch({ channel: 'chromium' })
  t.after(() => browser.close())
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  const requests: string[] = []
  page.on('request', (request) => {
    if (!request.url().startsWith('file:')) {
      requests.push(request.url())
    }
  })
  const url = pathToFileURL(resolve('dist/demo.html')).href
  await page.goto(url)
  const messages = ['message', 'formation', 'adresse', 'promotion', 'echelon', 'rappel-cv']
  const replies = ['repondre', ...messages.slice(1).map(id => 'repondre-' + id)]
  const sections = {
    '': ['accueil', 'aide', 'quitter'],
    'dossier': ['dossier', 'perso', 'carriere', 'positions', 'modalites', 'notation', 'affectation', 'anciennete', 'rapports', 'historiques', 'droits'],
    'courrier': ['courrier', 'envoyes', ...messages, 'ecrire', ...replies, 'archives', 'archive-affectation', 'archive-formation'],
    'perspectives': ['perspectives', 'promotions', 'autres-affectations', 'autres-parcours', 'cessation'],
    'cv': ['cv', 'diplomes', 'formations', 'activites', 'personnel', 'distinctions', 'edition', 'ajout-activite', 'ajout-distinction', 'ajout-formation', 'ajout-diplome', 'ajout-personnel'],
    'services': ['services', 'siam', 'mouvement-specifique', 'siae', 'guide-rendez-vous', 'siat2', 'concours', 'siad'],
    'guides': ['guides']
  }
  // Follow the demo's own links, including secondary tabs and form editors.
  const titles = new Map(Object.entries({
    'accueil': 'Accueil',
    'quitter': 'Fin de la démonstration',
    'courrier': 'Messages reçus',
    'envoyes': 'Messages envoyés',
    'message': 'Lecture d’un message',
    'formation': 'Lecture d’un message',
    'ecrire': 'Écrire un message',
    'repondre': 'Répondre à un message',
    'repondre-formation': 'Répondre à un message',
    'archive-affectation': 'Message archivé',
    'archive-formation': 'Message archivé',
    'archives': 'Archives du courrier',
    'dossier': 'Synthèse',
    'positions': 'Positions et congés',
    'modalites': 'Modalités de service',
    'notation': 'Notation',
    'historiques': 'Anciens rapports d’inspection',
    'promotions': 'Promotions',
    'autres-parcours': 'Autres parcours',
    'edition': 'Éditer votre CV',
    'ajout-activite': 'Mise à jour du CV',
    'services': 'Vos Services',
    'aide': 'Aide'
  }))
  const routes = new Set(['accueil'])
  const actions = new Set(['valider', 'retirer', 'imprimer'])
  const subjects = new Map<string, string>()
  for (const width of [320, 640, 860, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    for (const route of routes) {
      // Two successive routes can have the same active section.
      await page.evaluate(hash => new Promise<void>((resolve) => {
        window.addEventListener('hashchange', () => resolve(), { once: true })
        location.hash = hash
      }), route)
      await assertFits(page)
      const layout = await page.evaluate(() => {
        const header = document.querySelector('[data-bip-header]')!
        const nav = document.querySelector('[data-bip-side]')!
        const main = document.querySelector('[data-bip-main]')!
        const banner = document.querySelector('.bip-banner')
        const footer = document.querySelector('body > center')!
        return {
          links: Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'), a => a.hash.slice(1)),
          titles: document.querySelectorAll('h1').length,
          home: !!banner,
          section: nav.querySelector('[aria-current]')?.closest('[data-bip-item]')?.getAttribute('data-bip-item') ?? '',
          message: main.hasAttribute('data-bip-message'),
          fits: nav.getBoundingClientRect().top >= header.getBoundingClientRect().bottom
            && main.getBoundingClientRect().bottom <= footer.getBoundingClientRect().top
            && main.scrollWidth <= main.clientWidth + 1
            && (!banner || banner.scrollWidth <= banner.clientWidth)
        }
      })
      const context = `${route} at ${width}px`
      const title = await page.title()
      assert.match(title, /^[^|]+ \| I-Prof$/, context)
      if (titles.has(route)) {
        assert.equal(title, `${titles.get(route)} | I-Prof`, context)
      }
      assert.ok(layout.fits, context)
      assert.equal(layout.titles, 1, context)
      assert.equal(layout.home, route === 'accueil', context)
      assert.equal(layout.section, Object.entries(sections).find(([, pages]) => pages.includes(route))?.[0], context)
      assert.equal(layout.message, messages.includes(route), context)
      if (route === 'courrier') {
        const links = await page.locator('tr[data-theme] a').evaluateAll(nodes =>
          nodes.map(node => [node.getAttribute('href')!.slice(1), node.textContent] as const))
        for (const [id, subject] of links) {
          subjects.set(id, subject)
        }
        assert.equal(subjects.size, links.length)
        if (width === 320) {
          const [write, archive] = await page.locator('[data-bip-mailbar] a:is([href="#ecrire"], [href="#archives"])')
            .evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().right))
          assert.ok(write && archive && Math.abs(write - archive) < 1, 'aligned mail actions')
        }
      } else if (messages.includes(route)) {
        assert.ok((await page.locator('[data-bip-message]').textContent())!.includes(subjects.get(route)!), context)
      } else if (replies.includes(route)) {
        const subject = subjects.get(messages[replies.indexOf(route)]!)!
        assert.equal(await page.locator('[name=sujet]').inputValue(), 'RE : ' + subject, context)
      }
      for (const target of layout.links) {
        if (target && !actions.has(target)) {
          routes.add(target)
        }
      }
    }
  }
  assert.deepEqual(routes, new Set(Object.values(sections).flat()))
  await page.getByRole('button', { name: 'Accueil I-Prof' }).click()
  await page.getByRole('link', { name: 'Valider' }).click()
  assert.match(await page.locator('output').innerText(), /aucune donnée envoyée/)
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    await page.locator('#email').fill('essai')
    await page.getByRole('link', { name: 'Quitter' }).click()
    await page.getByRole('heading', { name: 'Fin de la démonstration' }).waitFor()
    const restart = page.getByRole('link', { name: 'Recommencer' })
    const box = await restart.boundingBox()
    assert.ok(box && box.x >= 0 && box.x + box.width <= width && box.height >= 42)
    await restart.press('Enter')
    await page.locator('[data-bip-dashboard]').waitFor()
    assert.equal(await page.locator('#email').inputValue(), 'camille.martin')
  }
  assert.deepEqual(requests, [])
})
