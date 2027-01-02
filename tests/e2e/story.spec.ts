import { expect, test } from '@playwright/test'

test('the four-day story supports touch, desk calls, both puzzles and the replay choice',async({browser})=>{
  const page=await browser.newPage({viewport:{width:360,height:640},hasTouch:true})
  try{
    await page.goto('/?legacy')
    await page.getByRole('button',{name:/Play story/}).tap()
    const chapter=page.locator('.episode')
    const answers=page.locator('.answers button')
    const visited=new Set<string>()
    for(let step=0;step<80;step++){
      const id=(await chapter.getAttribute('data-scene'))!
      visited.add(id)
      if(id==='choice')break
      if(id==='orders'||id==='wires'){
        for(const i of [1,2,0])await answers.nth(i).tap()
      }else if(id==='search'){
        await answers.nth(1).tap()
        await answers.first().tap()
      }else if(id==='bag'||id==='syncs'){
        await page.locator('.answers button:enabled').first().tap()
      }else if(id==='champ'){
        await expect(page.getByLabel('Replay dialogue')).toBeVisible()
        await answers.first().tap()
      }else await answers.first().tap()
    }
    for(const id of ['clap','photo','founder','shared','logs','choice'])expect(visited.has(id)).toBe(true)
    await answers.first().tap()
    await answers.first().tap()
    await answers.first().tap()
    await expect(page.getByRole('heading',{name:'Walk Away'})).toBeVisible()
    await answers.first().tap()
    await answers.nth(1).tap()
    for(let i=0;i<3;i++){
      await expect(answers).toHaveCount(4-i)
      await answers.first().tap()
      await answers.first().tap()
    }
    await expect(chapter).toHaveAttribute('data-scene','family')
  }finally{await page.close()}
})
