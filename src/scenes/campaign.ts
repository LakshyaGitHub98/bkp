import { Campaign } from '../core/campaign'
import { activities, titles, suspects } from '../content/chapters'
import { cast, argumentsList } from '../content/demo-day'
import { effect, quiet, roomSilent, speakLine, hasLine, announce } from '../services/audio'
import { loadLosses, saveLosses } from '../services/save'
import { portrait } from './portrait'
import './campaign.css'

export function storyMode(root: HTMLElement, home: () => void) {
  const game = new Campaign()
  let release: (()=>void) | undefined
  let timer = 0
  function clear() {
    clearInterval(timer)
    quiet()
    release?.()
    release = undefined
  }
  function exit() {
    clear()
    home()
  }
  function next(index = 0) {
    if (game.next(index) === 'fight') void fight()
    else render()
  }
  async function fight() {
    clear()
    roomSilent(false)
    root.innerHTML = '<p class="loading">Boardroom…</p>'
    try {
      const { mountFight } = await import('./fight')
      const losses = loadLosses()
      announce('fight')
      await mountFight(root, game.courage, losses, outcome => {
        if (outcome === 'lose') saveLosses(losses+1)
        game.finish(outcome)
        render()
      },game.evidence)
    } catch (error) {
      console.error(error)
      root.innerHTML = '<button>Retry fight</button><button>Title screen</button>'
      root.querySelectorAll('button')[0]!.onclick = fight
      root.querySelectorAll('button')[1]!.onclick = exit
    }
  }
  function render(scene = game.scene, after?:()=>void) {
    clear()
    const {id,task,at,who,text,options,seconds} = scene
    const [name, actor] = cast[who]
    const ending = game.final
    roomSilent(id==='choice' || id==='zero' || who==='papa' || !!game.result)
    root.innerHTML = `<section class="episode">
      <canvas></canvas><header><button aria-label="Title screen">×</button><span></span></header>
      <article><div class="ticks"></div><small></small><h1 tabindex="-1"></h1>
      <p class="script"></p><div class="activity" role="status"></div><div class="answers"></div></article>
    </section>`
    const panel = root.querySelector<HTMLElement>('.episode')!
    panel.dataset.scene = id
    panel.dataset.day = String(game.day+1)
    panel.querySelector<HTMLButtonElement>('header button')!.onclick = exit
    panel.querySelector('header span')!.textContent = '0'+(game.day+1)+' / '+titles[game.day]
    const heading = panel.querySelector('h1')!
    const sub = panel.querySelector('small')!
    const status = panel.querySelector<HTMLElement>('.activity')!
    const answers = panel.querySelector<HTMLElement>('.answers')!
    const line = panel.querySelector<HTMLElement>('.script')!
    heading.textContent = name
    line.textContent = text
    sub.textContent = at
    heading.focus({preventScroll:true})
    for (let i=0;i<titles.length;i++) {
      const tick = document.createElement('i')
      tick.classList.toggle('lit',i<=game.day)
      panel.querySelector('.ticks')!.append(tick)
    }
    const face = panel.querySelector('canvas')!
    if (actor >= 0 && !task && !ending) {
      release = portrait(face, id==='shares'||id==='promote'?8:actor, 'chapter')
    } else {
      face.remove()
      panel.classList.add('insert')
      const mark = document.createElement('div')
      mark.className = 'stamp'
      mark.textContent = ending ? 'FIN' : who === 'papa' ? '☎' : id === 'zero' ? '0' : at.split(' · ')[0]!
      panel.prepend(mark)
    }

    if (id==='box') {roomSilent(false);effect('exit');roomSilentSoon()}
    const audioId = id
    if (hasLine(audioId)) {
      const replay = document.createElement('button')
      replay.className='replay'
      replay.textContent='↻'
      replay.setAttribute('aria-label','Replay dialogue')
      replay.onclick=()=>speakLine(audioId)
      sub.after(replay)
      speakLine(audioId)
    }
    function roomSilentSoon() {
      timer=window.setInterval(()=>{clearInterval(timer);roomSilent(true)},900)
    }
    function button(label:string, action:()=>void, gold=false) {
      const b=document.createElement('button')
      b.textContent=label
      if (gold) b.className='primary'
      b.onclick=action
      answers.append(b)
      return b
    }
    function proceed() { button('Continue',after ?? (()=>next()),true) }
    if (ending) {
      const title = {win:'Naya Boss',lose:'Bahar',walk:'Walk Away'}[game.result!]
      heading.textContent = title
      if (game.king) status.textContent = '★ Kalesh King  ·  3/3 saboot'
      if (game.result==='lose') button('Rematch',()=>void fight(),true)
      if (game.result==='walk') button('Kya hota agar?',()=>{game.replay();render()},true)
      if (game.result==='win') button('Replay',()=>storyMode(root,home),true)
      button('Share card',async()=>{
        const message = 'Mera ending: '+title+'. Tumhara?'
        try {
          if (navigator.share) await navigator.share({title:'Corporate Kalesh',text:message})
          else {await navigator.clipboard.writeText(message); status.textContent='Copied · '+message}
        } catch {status.textContent=message}
      })
      button('Title screen',exit)
    } else if (task==='confront') {
      status.textContent = game.said.size+' / 3'
      argumentsList.forEach(([key,argument],i)=>{
        if (!game.said.has(i)) button(argument,()=>{
          const done=game.speak(i)
          render({id:key,at,who,text:argument},()=>done ? next() : render())
        })
      })
    } else if (task==='desks') {
      button('Office mein dhoondho',async()=>{
        clear()
        const {startRush}=await import('./rush')
        if (!panel.isConnected) return
        try {await startRush(root,()=>next(),()=>render(),game)}
        catch {render()}
      },true)
      button('Desk phone se poochho',()=>{
        answers.replaceChildren()
        suspects.forEach((suspect,i)=>{
          if (!game.interviewed.has(i)) button(cast[suspect.who][0],()=>{
            render(suspect,()=>game.interview(i)?next():render())
          })
        })
      })
    } else if (task==='chai' || task==='wires') {
      const drinks = task==='chai'
      const prompt=()=> {
        status.textContent = (game.progress+1)+'/3   ·   '+(drinks ? activities.orders : activities.wires)[game.progress]
      }
      prompt()
      const labels=drinks ? activities.drinks : activities.ports
      labels.forEach((label,i)=>{
        const b=button(label,()=>{
          if (!game.match(i)) {effect('block');prompt();status.textContent+=' · '+activities.wrong;return}
          effect('grab')
          b.disabled=true
          if (game.completed) next()
          else prompt()
        })
      })
    } else if (task==='dodge'||task==='lift') {
      const lift=task==='lift'
      let start=performance.now()
      const buttons=(lift ? activities.lanes : activities.dodge).map((label,i)=>button(label,()=>move(i)))
      function move(i:number) {
        if (!panel.isConnected) return
        const before=game.lostMinutes
        const done=game.move(i,performance.now()-start)
        const miss=game.lostMinutes>before
        effect(miss?'hit':'step')
        start=performance.now()
        if (done) {
          clearInterval(timer)
          answers.replaceChildren()
          status.textContent=lift ? game.flags.has('caught') ? activities.caught : activities.success :
            'Meeting time · '+game.lostMinutes+' min'
          proceed()
        } else tick()
      }
      function tick() {
        const elapsed=performance.now()-start
        if (!lift && elapsed>=3800) return move(-1)
        const danger=game.danger(elapsed)
        status.textContent = lift ? '→ '+activities.lanes[game.progress] :
          activities.invites[game.progress]+' · '+Math.ceil((3800-elapsed)/1000)+'s · '+game.lostMinutes+' min'
        buttons.forEach((b,i)=>{
          b.classList.toggle('danger',i===danger)
          b.disabled=lift && i!==game.progress
        })
      }
      tick()
      timer=window.setInterval(tick,60)
    } else if (options) {
      options.forEach((label,i)=>button(label,()=>next(i),i===0))
      if (seconds) {
        const start=performance.now()
        const countdown=document.createElement('progress')
        countdown.max=seconds
        countdown.value=seconds
        countdown.setAttribute('aria-label','Seconds remaining')
        status.after(countdown)
        timer=window.setInterval(()=>{
          const elapsed=(performance.now()-start)/1000
          countdown.value=seconds-elapsed
          if (id==='mail') status.textContent=activities.typed.slice(0,Math.floor(elapsed*13))+'▏'
          else if (Math.floor(elapsed)!==Math.floor(seconds-Number(status.dataset.time??seconds))) effect('step')
          status.dataset.time=String(countdown.value)
          if (elapsed>=seconds) next(id==='photo'?1:0)
        },70)
      }
    } else proceed()
  }
  render()
}
