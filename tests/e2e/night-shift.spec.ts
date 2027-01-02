import { expect, test, type Page } from '@playwright/test'
import { tasks, puzzles } from '../../src/content/night-shift'

async function duel(page:Page, rocky:boolean) {
  await expect(page.getByLabel('3D practice arena')).toBeVisible()
  await page.keyboard.down('d')
  // Read and activate a control in the same browser task. The final hit
  // replaces the controls, so two separate locator reads can race the win.
  await page.evaluate(()=>new Promise<void>(resolve=>{
    const timer=setInterval(()=>{
      const special=document.querySelector<HTMLButtonElement>('[data-special]')
      if (!special) {
        clearInterval(timer)
        resolve()
        return
      }
      const name=special.querySelector('b')?.textContent
      if (name==='Reply All'||name==='Full & Final') special.click()
      else document.querySelector<HTMLButtonElement>('[data-kick]')?.click()
    },155)
  }))
  await page.keyboard.up('d')
  await expect(page.getByRole('status')).toContainText(rocky?'envelope':'Khanna haar')
  await page.getByRole('button',{name:'Aage →'}).tap()
}

test('Family Mode follows the five chapters, both fights, auditor, credits and replay',async({browser})=>{
  test.setTimeout(720000)
  const page=await browser.newPage({viewport:{width:360,height:640},hasTouch:true})
  const tap=async(name:string)=>page.getByRole('button',{name,exact:true}).tap({timeout:25000})
  const next=async(count:number)=>{for(let i=0;i<count;i++) await tap('Aage →')}
  const errors:string[]=[]
  page.on('pageerror',e=>errors.push(e.message))
  try {
    await page.goto('/?legacy')
    await tap('Play V2 · 3:12 AM')
    await tap('Family Mode · Play')
    await next(1)
    await expect(page.locator('.scene-panel')).toContainText('[beep]')
    await tap('Skip prologue')
    for(const [i,task] of tasks.entries()){
      if (i && tasks[i-1]!.chapter!==task.chapter) await tap('Start chapter')
      await expect(page.locator('.quest strong')).toHaveText(task.goal)
      const go=page.locator('.go')
      if (await go.textContent()==='Walk there · T') await go.tap()
      await tap('Interact · T')
      await next(task.lines.length)
      const kind=task.challenge
      if (!kind || kind==='choice') continue
      if (kind==='rocky') {await duel(page,true);continue}
      if (kind==='cctv') {
        await page.waitForFunction(()=>document.querySelector('.stamp')?.textContent==='03:12:02')
        await tap('Pause CCTV')
        await expect(page.locator('.feed small')).toContainText('cup')
      }
      const [,answers,correct]=puzzles[kind]
      await tap(answers[correct]!)
      await next(1)
    }
    await tap('Nikal jao')
    await next(2)
    await expect(page.locator('.scene-panel')).toContainText('Walk Away')
    await tap('Replay choice')
    await tap('Saavdhan')
    await expect(page.getByRole('status')).toContainText('Khanna wins',{timeout:55000})
    await next(3)
    await tap('Rematch')
    for(const [answer,proof,count] of [['Neha.','Neha.',4],['Main tha.','Main tha.',2],['timeout','card maine',2]] as const) {
      await duel(page,false)
      await expect(page.locator('.scene-panel')).toContainText('3:12 par kaun tha?')
      if (answer!=='timeout') await tap(answer)
      await expect(page.locator('.scene-panel p')).toContainText(proof)
      await next(count)
      await expect(page.locator('.scene-panel')).toContainText('kursi khaali')
      await next(2)
      await expect(page.locator('.scene-panel')).toContainText('End credits')
      await expect(page.locator('.scene-panel')).not.toContainText('R. Sharma')
      await next(2)
      await expect(page.locator('.scene-panel')).toContainText('R. Sharma')
      await next(3)
      if (answer!=='timeout') {
        await tap('Replay choice')
        await tap('Saavdhan')
      }
    }
    await tap('Title')
    expect(errors).toEqual([])
  } finally {await page.close()}
})

test('18+ confirmation unlocks Kalesh dialogue and Kal defers the morning tasks',async({page})=>{
  await page.goto('/?legacy')
  const click=(name:string)=>page.getByRole('button',{name}).click()
  await click('Play V2')
  await click('Kalesh Mode')
  await click('I’m 18')
  await click('Aage')
  await expect(page.locator('.scene-panel')).toContainText('saale')
  for(let i=0;i<6;i++) await click('Aage')
  await click('Kal')
  await expect(page.locator('.scene-panel')).toContainText('do minute')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button',{name:'Play V2'})).toBeVisible()
})
