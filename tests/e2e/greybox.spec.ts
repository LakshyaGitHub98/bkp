import { expect, test, type Page } from '@playwright/test'

async function openArena(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'V2 Fight Lab' }).click()
  await expect(page.getByRole('heading', { name: 'V2 Fight Lab' })).toBeVisible()
  await expect(page.getByLabel('3D practice arena')).toBeVisible()
}

test('keyboard moves into range, charges a heavy, rolls and returns to the title', async ({ page }) => {
  await page.clock.install()
  await openArena(page)
  await page.keyboard.down('d')
  await page.clock.runFor(480)
  await page.keyboard.up('d')
  await page.keyboard.down('j')
  await page.clock.runFor(475)
  await expect(page.getByRole('status')).toContainText('Heavy ready')
  await page.keyboard.up('j')
  await page.clock.runFor(250)
  await expect(page.getByRole('progressbar', { name: 'Opponent HP' })).toHaveAttribute('value', '81')
  await expect(page.getByRole('progressbar', { name: 'Gussa' })).toHaveAttribute('value', '15')
  await page.clock.runFor(600)
  await page.keyboard.press('Space')
  await expect(page.getByRole('status')).toContainText(/Dodging|Attack avoided/)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Play story · Day 1' })).toBeVisible()
})

test('360-by-640 touch joystick moves into kick range and touch controls fit', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 360, height: 640 }, hasTouch: true })
  try {
    await page.clock.install()
    await openArena(page)
    const joystick = page.getByLabel('Move joystick')
    const kick = page.getByRole('button', { name: /^Kick/ })
    for (const name of [/^Punch/, /^Kick/, /^Block/, /^Dodge/]) {
      await expect(page.getByRole('button', { name })).toBeInViewport({ ratio: 1 })
    }
    const box = (await joystick.boundingBox())!
    const point = { x: box.x + box.width * .9, y: box.y + box.height / 2 }
    const session = await page.context().newCDPSession(page)
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
    await page.clock.runFor(485)
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await kick.tap()
    await page.clock.runFor(210)
    await expect(page.getByRole('progressbar', { name: 'Opponent HP' })).toHaveAttribute('value', '89')
    await page.getByRole('button', { name: 'Exit', exact: true }).tap()
    await expect(page.getByRole('button', { name: 'Office rush · 3D' })).toBeVisible()
  } finally {
    await page.close()
  }
})
