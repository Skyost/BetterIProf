import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chromium } from 'playwright'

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
