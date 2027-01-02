import { expect, test, type Page } from '@playwright/test'

async function openArena(page: Page) {
  await page.goto('/?legacy')
  await page.getByRole('button', { name: 'V2 Fight Lab' }).click()
  await expect(page.getByRole('heading', { name: 'V2 Fight Lab' })).toBeVisible()
  await expect(page.getByLabel('3D practice arena')).toBeVisible()
}

test('clears the interns, sees Neha expose the billing and finishes Khanna on mobile', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 360, height: 640 }, hasTouch: true })
  try {
    await page.clock.install()
    await openArena(page)
    await page.keyboard.down('d')
    await page.clock.runFor(650)
    await page.keyboard.up('d')
    const kick = page.getByRole('button', { name: /^Kick/ })
    const attack = async (count: number) => {
      for (let i = 0; i < count; i++) {
        await kick.tap()
        await page.clock.runFor(560)
      }
    }
    await attack(4)
    await expect(page.getByText(/2\/3 · Reply All/)).toBeVisible()
    await page.clock.runFor(2350)
    await page.getByRole('button', { name: /^Reply All/ }).tap()
    await page.clock.runFor(600)
    await attack(2)
    await expect(page.getByText(/3\/3 · Hum Family Hain/)).toBeVisible()
    await expect(page.getByText(/Arjun, ye sun/)).toBeVisible()
    await page.clock.runFor(1300)
    await expect(page.getByText(/Neha ne recording/)).toBeVisible()
    await page.clock.runFor(3700)
    await attack(3)
    await page.getByRole('button', { name: /^Full & Final/ }).tap()
    await page.clock.runFor(2000)
    await expect(page.getByRole('status')).toContainText('Khanna haar gaya')
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible()
  } finally {
    await page.close()
  }
})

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
