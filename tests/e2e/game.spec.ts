import { expect, test, type Page } from '@playwright/test'

async function chooseFight(page: Page) {
  await page.getByRole('button', { name: 'Skip to choice' }).click()
  await page.getByRole('button', { name: 'Ab bahut ho gaya!' }).click()
  await page.getByRole('button', { name: 'Meri appraisal bhi aise hi ki thi?' }).click()
  await expect(page.locator('canvas')).toBeVisible()
}

test('touch can play the office story and choose Silent Exit', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 360, height: 640 }, hasTouch: true })
  try {
    await page.goto('/?legacy')
    await page.getByRole('button', { name: 'Start shift' }).tap()
    for (let line = 0; line < 3; line++) await page.getByRole('button', { name: 'Continue' }).tap()
    await page.getByRole('button', { name: 'Chup-chaap chale jao' }).tap()
    await expect(page.getByRole('heading', { name: 'Silent Exit' })).toBeVisible()
    await page.getByRole('button', { name: 'Kya hota agar…' }).tap()
    await expect(page.getByRole('button', { name: 'Ab bahut ho gaya!' })).toBeVisible()
  } finally {
    await page.close()
  }
})

test('keyboard can win with attacks, blocks and Blast', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.src.endsWith('/last-shot.mp3')) {
        this.addEventListener('playing',()=>{document.body.dataset.shot='played'},{once:true})
        document.body.dataset.wins = String(Number(document.body.dataset.wins ?? 0) + 1)
      }
      return play.call(this)
    }
  })
  await page.clock.install()
  await page.goto('/?legacy')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button',{name:'Skip to choice'})).toBeFocused()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page.locator('canvas')).toBeVisible()

  await expect(page.locator('body')).not.toHaveAttribute('data-wins')
  const boss = page.getByRole('progressbar', { name: 'Boss health' })
  await page.keyboard.press('j')
  await expect(boss).toHaveAttribute('value', '94')
  await page.keyboard.down('k')
  await page.clock.runFor(8000)
  await page.keyboard.up('k')
  await expect(page.getByRole('progressbar', { name: 'Your health' })).toHaveAttribute('value', '97')

  for (let attempt = 0; attempt < 10; attempt++) {
    if (await page.getByRole('heading', { name: 'New Boss' }).isVisible()) break
    const blast = page.getByRole('button', { name: /Blast/ })
    if (await blast.getAttribute('aria-disabled') === 'false') await page.keyboard.press('l')
    else {
      await page.keyboard.down('j')
      await page.clock.runFor(700)
      await page.keyboard.up('j')
    }
    await page.keyboard.down('k')
    await page.clock.runFor(8800)
    await page.keyboard.up('k')
  }
  await expect(page.getByRole('heading', { name: 'New Boss' })).toBeVisible()
  await expect(page.locator('body')).not.toHaveAttribute('data-wins')
  await expect(page.locator('body')).not.toHaveAttribute('data-shot')
})

test('touch attacks work and a defeat can immediately rematch', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 360, height: 640 }, hasTouch: true })
  try {
    await page.clock.install()
    await page.goto('/?legacy')
    await chooseFight(page)
    await page.getByRole('button', { name: /Attack/ }).tap()
    await expect(page.getByRole('progressbar', { name: 'Boss health' })).toHaveAttribute('value', '94')
    await page.clock.runFor(56_000)
    await expect(page.getByRole('heading', { name: 'Thrown Out' })).toBeVisible()
    await page.getByRole('button', { name: 'Rematch' }).tap()
    await expect(page.getByRole('progressbar', { name: 'Your health' })).toHaveAttribute('value', '100')
    await expect(page.getByRole('progressbar', { name: 'Frustration' })).toHaveAttribute('value', '50')
  } finally {
    await page.close()
  }
})

test('office rush supports pointer movement, turning and exit', async ({ page }) => {
  await page.goto('/?legacy')
  await page.getByRole('button', { name: /Office rush/ }).click()
  const stick = page.getByLabel('Move', { exact: true })
  await expect(stick).toBeVisible({ timeout: 15000 })
  await expect(page.locator('.marker')).toHaveText('9 m')
  await expect(page.locator('.subtitles')).toContainText('फाइलें')
  const box = (await stick.boundingBox())!
  await page.mouse.move(box.x + box.width / 2 - 6, box.y + 12)
  await page.mouse.down()
  await expect(page.locator('.marker')).toHaveText(/[3-6] m/, { timeout: 15000 })
  await page.mouse.up()
  const arrow = page.locator('.mission span')
  const initial = await arrow.getAttribute('style')
  await page.keyboard.down('e')
  await expect(arrow).not.toHaveAttribute('style', initial!)
  await page.keyboard.up('e')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: /Office rush/ })).toBeVisible()
})

test('starts the announcer and office ambience after a gesture and mutes both', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      // The paper effect ends before the announcer and must not overwrite its state.
      if (!this.loop && !this.src.endsWith('/begin.ogg')) return play.call(this)
      // Keep the short cue active until the test presses mute on slower machines.
      if (!this.loop) this.playbackRate = .25
      const channel = this.src.endsWith('/begin.ogg') ? 'voice' : 'ambience'
      this.addEventListener('playing', () => {
        document.body.dataset[channel] = 'playing'
      })
      this.addEventListener('pause', () => {
        document.body.dataset[channel] = 'paused'
      })
      return play.call(this)
    }
  })
  await page.goto('/?legacy')
  const body = page.locator('body')
  await page.getByRole('button', { name: 'Start shift' }).click()
  await expect(body).toHaveAttribute('data-ambience', 'playing')
  await expect(body).toHaveAttribute('data-voice', 'playing')
  await page.getByRole('button', { name: 'Sound on' }).click()
  await expect(body).toHaveAttribute('data-ambience', 'paused')
  await expect(body).toHaveAttribute('data-voice', 'paused')
})

test('talk to Meera, take the printer task and return to roaming', async ({ page }) => {
  await page.goto('/?legacy')
  await page.getByRole('button', { name: /Office rush/ }).click()
  await expect(page.locator('.marker')).toHaveText('9 m')
  await page.keyboard.down('a')
  await expect(page.locator('.talk')).toBeVisible()
  await page.keyboard.up('a')
  await page.keyboard.press('t')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading')).toHaveText('Meera')
  await dialog.getByRole('button', { name: 'Theek hai' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.locator('.mission small')).toContainText('Aman')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: /Office rush/ })).toBeVisible()
})
