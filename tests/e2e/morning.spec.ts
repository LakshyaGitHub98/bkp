import { test, expect } from '@playwright/test'

test('one Play button starts a continuous journey to a moving conversation',async({browser})=>{
  test.setTimeout(360000)
  const page=await browser.newPage({viewport:{width:360,height:640},hasTouch:true})
  page.setDefaultTimeout(70000)
  const errors:string[]=[]
  page.on('pageerror',error=>errors.push(error.message))
  try {
    await page.goto('/')
    await page.locator('.play:enabled').waitFor()
    await expect(page.getByRole('button')).toHaveCount(1)
    await page.getByRole('button',{name:'Play'}).tap()
    await expect(page.locator('.journey')).toBeVisible({timeout:5000})
    await expect(page.locator('.morning > canvas')).toHaveAttribute('data-look','pg')
    await page.locator('.advance').tap()
    await page.locator('.skip').waitFor()
    await expect(page.locator('.morning > canvas')).toHaveAttribute('data-look','ssb')
    await page.locator('.skip').tap()
    await page.getByText('Bhola se chai lo').waitFor()
    await expect(page.locator('.morning > canvas')).toHaveAttribute('data-look','office')
    await page.locator('.advance').tap()
    await page.getByText('Synergix ke gate tak jao').waitFor()
    await page.locator('.advance').tap()
    await page.getByText('Neha ke saath chai').waitFor()
    await page.locator('.go').tap()
    await page.getByText('Interact · T').tap()
    await expect(page.locator('.subtitle')).not.toBeEmpty()
    await expect(page.locator('.stick')).toBeVisible()
    await expect(page.locator('.scene-panel')).toBeHidden()
    await page.getByText('Client demo dikhao').waitFor()
    expect(errors).toEqual([])
  } finally {await page.close()}
})
