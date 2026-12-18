import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chromium } from 'playwright'
import { fixture, rollover } from '../demo/fixture.ts'

test('all six V4 section buttons have separate, embedded hover images', () => {
  const sections = Array.from(fixture('accueil').matchAll(/<img [^>]*src="([^"]+#\/s_\w+_of\.jpg)"/g))
  assert.equal(sections.length, 6)
  for (const [, src] of sections) {
    assert.ok(src)
    const hover = rollover(src)
    assert.ok(hover && hover.startsWith('data:image/jpeg;base64,'))
    assert.equal(hover.split('#')[1], src.split('#')[1]!.replace('_of.', '_ov.'))
    assert.notEqual(hover.split('#')[0], src.split('#')[0])
  }
  assert.equal(rollover('s_dossier_on.jpg'), undefined)
})

test('the seven dossier tabs use their own rollover and the guide leaves the demo open', () => {
  const [summary, career] = [fixture('dossier'), fixture('carriere')]
  const files = new Set([summary, career].flatMap(html =>
    Array.from(html.matchAll(/#\/(o_\w+_i\.gif)"/g), match => match[1]!)))
  assert.equal(files.size, 7)
  for (const file of files) {
    assert.ok(rollover(file)?.endsWith(file.replace('_i.gif', '_s.gif')), file)
    assert.equal(rollover(file.replace('_i.gif', '_a.gif')), undefined)
  }
  assert.match(summary, /href="https:\/\/www\.education\.gouv\.fr\/i-prof-l-assistant-carriere-12194" target="_blank" rel="noopener noreferrer"><img alt="Les guides"/)
})

test('offline demo restores the V4 artwork, layout and form state', async (t) => {
  const browser = await chromium.launch({ channel: 'chromium' })
  t.after(() => browser.close())
  const page = await browser.newPage({ offline: true, viewport: { width: 1280, height: 900 } })
  await page.goto(new URL('../dist/demo.html', import.meta.url).href)
  const toggle = page.locator('#demo button')
  const email = page.locator('#email')
  await email.fill('essai')
  await toggle.click()
  assert.equal(await email.inputValue(), 'essai')
  assert.deepEqual(await page.locator('input[name=presentation]').boundingBox(), { x: 0, y: 0, width: 357, height: 72 })
  assert.match(await page.locator('td.bandeau[background]').evaluate(td => getComputedStyle(td).backgroundImage), /^url\("data:image\/jpeg/)
  const buttons = page.locator('.asection img')
  assert.equal(await buttons.count(), 6)
  assert.ok(await buttons.evaluateAll(images => images.every(img => img.clientWidth === 145 && img.clientHeight === 41)))
  for (const image of await buttons.all()) {
    await image.hover()
    const current = await image.evaluate(async (img: HTMLImageElement) => {
      await img.decode()
      return [img.currentSrc.endsWith('_ov.jpg'), img.clientWidth, img.clientHeight]
    })
    assert.deepEqual(current, [true, 145, 41])
    await email.hover()
    assert.equal(await image.getAttribute('srcset'), null)
  }
  const descriptions = page.locator('table:has(> tbody > tr > td > img[src$="/fleche.gif"])')
  assert.equal((await descriptions.boundingBox())?.width, 600)
  await toggle.click()
  assert.equal(await email.inputValue(), 'essai')
  assert.equal(await page.locator('.bip-description').count(), 6)
  await toggle.click()
  await page.locator('a[href="#cv"]').click()
  await page.locator('a[href="#diplomes"]').click()
  const tab = page.locator('img[src$="/o_Cv_Diplomes_a.gif"]')
  await tab.waitFor()
  await page.evaluate(() => Promise.all(Array.from(document.images, image => image.decode())))
  assert.deepEqual(await tab.evaluate(img => [img.clientWidth, img.clientHeight]), [100, 34])
  for (const width of [320, 900]) {
    await page.setViewportSize({ width, height: 800 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
  }
  await toggle.click()
  assert.equal(await page.locator('.bip-tab[aria-current]').innerText(), 'Titres et diplômes')
})

test('dossier tabs respond to hover, Escape and keyboard navigation', async (t) => {
  const browser = await chromium.launch({ channel: 'chromium' })
  t.after(() => browser.close())
  const page = await browser.newPage({ offline: true, reducedMotion: 'reduce' })
  await page.goto(new URL('../dist/demo.html#dossier', import.meta.url).href)
  const tab = page.locator('[data-bip-tabs] a[aria-controls="menu1"]')
  const color = () => tab.locator('.bip-tab').evaluate(el => getComputedStyle(el).backgroundColor)
  const menu = page.locator('#menu1')
  const resting = await color()
  await tab.hover()
  assert.notEqual(await color(), resting)
  assert.ok(await menu.isVisible())
  await page.keyboard.press('Escape')
  assert.ok(await menu.isHidden())
  await tab.press('ArrowDown')
  assert.ok(await menu.isVisible())
  await page.keyboard.press('Escape')
  assert.ok(await menu.isHidden())
  assert.ok(await tab.evaluate(node => node === document.activeElement))
  await page.locator('#demo button').hover()
  await tab.hover()
  await menu.getByRole('link', { name: 'Positions et congés' }).click()
  await page.waitForFunction(() => document.title === 'Positions et congés | I-Prof')
  assert.equal(await page.locator('.bip-tab[aria-current]').innerText(), 'Carrière')
  await page.locator('#demo button').click()
  for (const [id, count, offset] of [['menu1', 4, 2], ['menu2', 2, 0]] as const) {
    const image = page.locator(`a[aria-controls="${id}"] > img`)
    const popup = page.locator('#' + id)
    await image.hover()
    const anchor = await image.boundingBox()
    const box = await popup.boundingBox()
    assert.ok(anchor && box && Math.abs(box.x - anchor.x - offset) < 1)
    assert.equal(box.y, anchor.y + anchor.height + 4)
    assert.equal(await popup.locator('a').count(), count)
    const first = popup.locator('a > div').first()
    const colors = () => first.evaluate(el => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor])
    assert.deepEqual(await colors(), ['rgb(255, 255, 255)', 'rgb(99, 99, 255)'])
    await page.mouse.move(anchor.x + 10, box.y - 2)
    assert.ok(await popup.isVisible())
    await first.hover()
    assert.deepEqual(await colors(), ['rgb(99, 99, 255)', 'rgb(255, 255, 255)'])
    await page.mouse.move(10, 10)
    await popup.waitFor({ state: 'hidden', timeout: 1500 })
  }
})
