import { chromium } from 'playwright'
import { readdir, stat } from 'node:fs/promises'
import { join } from 'node:path'

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH })
try {
  const page = await browser.newPage({viewport:{width:360,height:640},hasTouch:true,isMobile:true,deviceScaleFactor:2})
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions',{
    offline:false,latency:80,downloadThroughput:1_250_000,uploadThroughput:375_000,connectionType:'cellular4g',
  })
  const bytes = () => page.evaluate(()=>['navigation','resource']
    .flatMap(type=>performance.getEntriesByType(type)).reduce((sum,item)=>sum+item.transferSize,0))
  const tap = name => page.getByRole('button',{name}).tap()
  await page.goto(process.argv[2] ?? 'http://127.0.0.1:5199/')
  await page.locator('.play:enabled').waitFor()
  const titleMs = await page.evaluate(()=>Math.round(performance.now()))
  await page.waitForLoadState('networkidle')
  const titleBytes = await bytes()
  const start = await page.evaluate(()=>performance.now())
  await tap('Play')
  await page.locator('.advance').waitFor()
  const controlsMs = await page.evaluate(t=>Math.round(performance.now()-t),start)
  await tap('Walk')
  await tap('Skip')
  await tap('Walk')
  await page.getByText('Synergix ke gate tak jao').waitFor()
  await tap('Walk')
  await page.getByRole('button',{name:/Walk there/}).waitFor()
  await page.waitForLoadState('networkidle')
  const officeBytes = await bytes()
  await tap('Walk there')
  await tap('Interact')
  await page.getByText('Client demo dikhao').waitFor()
  await tap('Walk there')
  const motion = await page.evaluate(async()=>{
    const intervals=[]
    let last = await new Promise(requestAnimationFrame)
    for (let i=0;i<120;i++) {
      const now=await new Promise(requestAnimationFrame)
      intervals.push(now-last)
      last=now
    }
    const gl=document.querySelector('canvas').getContext('webgl2')
    const ext=gl.getExtension('WEBGL_debug_renderer_info')
    return {
      renderer:ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown',
      averageFps:Math.round(120000/intervals.reduce((a,b)=>a+b)),
      p95FrameMs:Math.round(intervals.sort((a,b)=>a-b)[113]),
    }
  })
  const sizes=await Promise.all((await readdir('dist',{recursive:true})).map(path=>stat(join('dist',path))))
  const distBytes=sizes.reduce((total,item)=>total+(item.isFile()?item.size:0),0)
  console.log({titleMs,titleBytes,controlsMs,officeBytes,distBytes,...motion})
} finally {
  await browser.close()
}
