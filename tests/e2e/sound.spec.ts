import { expect, test } from '@playwright/test'

test('sound test waits for a gesture, generates samples, changes volume and mutes without files', async ({ page }) => {
  await page.route('**/assets/audio/*.ogg', route => route.abort())
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function(this: AudioNode, ...args: unknown[]) {
      if (this instanceof GainNode && args[0] instanceof AudioDestinationNode) {
        const probe = (this.context as AudioContext).createAnalyser()
        this.connect(probe)
        const data = new Float32Array(probe.fftSize)
        setInterval(() => {
          probe.getFloatTimeDomainData(data)
          document.body.dataset.level = String(Math.round(this.gain.value * 100))
          if (data.some(value => Math.abs(value) > .001)) document.body.dataset.signal = 'yes'
        },25)
      }
      return Reflect.apply(connect, this, args)
    } as typeof connect
  })
  await page.goto('/?sound-test')
  const body = page.locator('body')
  const voice = page.getByRole('button',{name:'Neha'})
  await expect(voice).toBeVisible()
  await expect(body).not.toHaveAttribute('data-level', /.+/)
  await page.getByRole('checkbox').check()
  await voice.click()
  await expect(page.locator('.audition.angry')).toContainText('Neha')
  await expect(body).toHaveAttribute('data-signal','yes')
  await page.getByRole('slider').press('ArrowLeft')
  await expect(body).toHaveAttribute('data-level','69')
  await page.getByRole('button',{name:'fight',exact:true}).click()
  await page.getByRole('button',{name:'Sound on'}).click()
  await expect(body).toHaveAttribute('data-level','0')
  await page.getByRole('button',{name:'Sound off'}).click()
  await expect(body).toHaveAttribute('data-level','69')
  await page.getByRole('button',{name:'stop'}).click()
  await page.waitForTimeout(300)
  await body.evaluate(node => node.removeAttribute('data-signal'))
  await page.getByRole('button',{name:'punch'}).click()
  await expect(body).toHaveAttribute('data-signal','yes')
})

test('subtitles survive missing Web Audio', async ({ page }) => {
  await page.addInitScript(() => { Reflect.deleteProperty(window, 'AudioContext') })
  await page.goto('/?sound-test')
  await page.getByRole('button',{name:'Khanna'}).click()
  await expect(page.locator('.audition')).toContainText('Interns!')
})
