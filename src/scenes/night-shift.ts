import { Audit, NightShift, type Verdict } from '../core/night-shift'
import { chapters, chores, dialogue, endings, intro, locations, puzzles, staffChat, type Line } from '../content/night-shift'
import { timing, type reactions } from '../content/reactions'
import { cast, type Speaker } from '../content/sound'
import { mumble, score, sfx, stopSound, stopVoice, volumeControl } from '../services/game-sound'
import { security } from './security'
import { roam } from './roam'
import './sound.css'
import './night-shift.css'

export function nightShift(root: HTMLElement, home:()=>void) {
  const live=!new URLSearchParams(location.search).has('legacy')
  let finale:import('./epilogue').Finale='office'
  let narrating=false
  const subtitle=document.createElement('output')
  subtitle.className='subtitle'
  subtitle.setAttribute('aria-live','polite')
  const game = new NightShift()
  const abort = new AbortController()
  const signal = abort.signal
  let losses = 0
  let removeOffice: (()=>void)|undefined
  let speaker = ''
  let busy = true
  const shell = document.createElement('section')
  shell.className = 'shift'
  shell.innerHTML = `<div class="world"></div><div class="topline"><button aria-label="Exit campaign">×</button><b></b></div>
    <aside class="quip" hidden></aside><section class="scene-panel"></section>`
  shell.classList.toggle('live',live)
  shell.append(subtitle)
  const world = shell.querySelector<HTMLElement>('.world')!
  const panel = shell.querySelector<HTMLElement>('.scene-panel')!
  const label = shell.querySelector('b')!
  const quip = shell.querySelector<HTMLElement>('.quip')!
  const exit = () => {
    abort.abort()
    removeOffice?.()
    stopSound()
    home()
  }
  shell.querySelector('button')!.onclick = exit
  shell.querySelector('.topline')!.append(volumeControl())
  root.replaceChildren(shell)
  window.addEventListener('keydown',e=>{
    if (e.key==='Escape' && shell.isConnected) exit()
  },{signal})
  let timeout = 0
  function react(event:keyof typeof reactions) {
    if(live)return
    const line = game.director.react(event,performance.now())
    if (!line) return
    quip.textContent = line
    quip.hidden = false
    clearTimeout(timeout)
    timeout = window.setTimeout(()=>quip.hidden=true,2300)
  }
  function show(title:string, text:string, buttons: [string,()=>void][], focus=true) {
    if (signal.aborted) return
    busy = true
    panel.hidden = false
    panel.innerHTML = '<h2></h2><p></p><div class="choices"></div>'
    panel.querySelector('h2')!.textContent = title
    panel.querySelector('p')!.textContent = game.director.caption(text)
    for (const [name,action] of buttons) {
      const control = document.createElement('button')
      control.textContent = name
      control.onclick = () => {sfx('ui');action()}
      panel.lastElementChild!.append(control)
    }
    if (focus) panel.querySelector('button')?.focus({preventScroll:true})
    panel.scrollTop=0
  }
  function say(lines:Line[],done:()=>void,skip?:()=>void) {
    if(live){
      panel.hidden=true
      busy=false
      narrating=true
      const queue: Line[]=[]
      for(const [who,raw] of lines){
        let chunk=''
        for(const word of game.director.caption(raw).split(/\s+/)){
          if(chunk && (chunk.length+word.length>32 || (chunk.length>14 && /[.!?]$/.test(chunk)))){queue.push([who,chunk]);chunk=''}
          chunk+=(chunk?' ':'')+word
        }
        if(chunk)queue.push([who,chunk])
      }
      const speak=()=>{
        if(signal.aborted)return
        stopVoice()
        const line=queue.shift()
        if(!line){
          subtitle.textContent=''
          narrating=false
          speaker=''
          done()
          return
        }
        const [who,text]=line
        if(who==='Sharma' && finale==='run')finale='reveal'
        speaker=who
        subtitle.textContent=text
        subtitle.setAttribute('aria-label',who+' · '+text)
        const duration=Math.max(1450,text.length*75)
        if(Object.hasOwn(cast,who))mumble(who as Speaker,text,text.includes('!'),duration/1000)
        if(text.includes('[beep]'))sfx('beep')
        if(who==='Phone')sfx('ui')
        window.setTimeout(speak,duration)
      }
      speak()
      return
    }
    let index = 0
    function next() {
      stopVoice()
      const line = lines[index++]
      speaker = ''
      if (!line) return done()
      const [who,text] = line
      speaker = who
      const options: [string,()=>void][] = [['Aage →',next]]
      if (skip) options.push(['Skip prologue',begin])
      show(who,text,options)
      const angry = text.includes('!')
      panel.querySelector('p')!.classList.toggle('angry',angry)
      if (Object.hasOwn(cast,who)) mumble(who as Speaker,text,angry)
      if (text.includes('{') && !game.director.kalesh) sfx('beep')
      if (who==='Phone') sfx('ui')
      if (skip && index===3) world.replaceChildren()
    }
    next()
  }
  function morning(index=0) {
    if (index===chores.length) return begin()
    const choose = (later:boolean) => {
      const result = game.morning(index,later)
      react('delay')
      say([['Arjun',result ?? dialogue.kal]],()=>morning(index+1),begin)
    }
    show('PG  /  0'+(index+1),dialogue.morning[index]!,[[chores[index]![0],()=>choose(false)],[dialogue.tomorrow,()=>choose(true)],['Skip prologue',begin]])
  }
  function prologue() {
    label.textContent = 'CAM 04'
    score('tension')
    security(world,signal)
    say(intro,()=>morning(),begin)
  }
  function settings() {
    label.textContent = '03:12 AM'
    show('Corporate Kalesh','',[
      ['Family Mode · Play',prologue],
      ['Kalesh Mode · 18+',()=>show('18+','Strong language',[
        ['I’m 18 or older',()=>{game.director.mode(true,true);prologue()}],
        ['Back',settings],
      ])],
    ])
  }
  function resume() {
    busy=false
    speaker=''
    panel.hidden=true
    label.textContent = chapters[game.task.chapter]!
    score(game.task.chapter>=4 ? 'tension':'office')
  }
  function begin(ready:()=>void=resume) {
    world.replaceChildren()
    panel.hidden=true
    busy=true
    label.textContent='Opening office…'
    speaker=''
    stopSound()
    score('office')
    void roam(world,game,signal,{
      finale:()=>finale,busy:()=>busy,narrating:()=>narrating,speaker:()=>speaker,
      arrived:()=>{
        if (busy || narrating) return
        if (game.near) {
          react(game.task.challenge ? 'clue' : 'office')
          say(game.task.lines,challenge)
        } else if (game.coworker) say([staffChat[game.coworker]!],resume)
      },
      journal:()=>!narrating && show('Phone',game.journal.map(line=>game.director.caption(line)).join('\n\n') ||
        chapters[game.task.chapter]!,[['Close',resume]]),
    }).then(dispose=>{
      if (signal.aborted) return dispose()
      removeOffice=dispose
      ready()
    }).catch(()=>show('Office unavailable','WebGL 2',[['Retry',()=>begin(ready)],['Title',exit]]))
  }
  function complete() {
    const previous = game.task.chapter
    game.complete()
    if (!live && previous!==game.task.chapter) {
      show(chapters[game.task.chapter]!,game.task.goal,[['Start chapter',resume]])
    } else resume()
  }
  function challenge() {
    const kind = game.task.challenge
    if (!kind) return complete()
    if (kind==='rocky') return fight(true)
    if (kind==='choice') return show('Arjun','',[
      [dialogue.verdict[0]!,()=>ending('walk')],[dialogue.verdict[1]!,()=>fight(false)],
    ])
    const [question,answers] = puzzles[kind]
    const start = performance.now()
    let frame: (()=>number|undefined)|undefined
    const select = (index:number) => {
      const elapsed = performance.now()-start
      const result = game.puzzle(index,elapsed,frame?.())
      if (result) {
        react('clue')
        sfx(kind==='file' ? 'printer' : 'ui')
        return say([['Office',result]],complete)
      }
      if (kind==='file' && elapsed>=timing.guard) return show('HR',dialogue.fileMiss,[['Retry',challenge]])
      panel.querySelector('p')!.textContent=dialogue.wrong
    }
    show(question,'',answers.map((answer,i)=>[answer,()=>select(i)]))
    if (kind==='cctv') {
      const player=document.createElement('section')
      panel.prepend(player)
      frame=security(player,signal,true)
      player.querySelector('button')!.focus({preventScroll:true})
    }
    if (kind==='file') {
      const bar = document.createElement('progress')
      bar.max=timing.guard
      panel.prepend(bar)
      function tick() {
        if (!bar.isConnected) return
        bar.value=timing.guard-(performance.now()-start)
        if (bar.value<=0) select(-1)
        else requestAnimationFrame(tick)
      }
      tick()
    }
  }
  function fight(rocky:boolean) {
    removeOffice?.()
    removeOffice=undefined
    stopSound()
    world.replaceChildren()
    panel.hidden=true
    label.textContent='Loading…'
    void import('./greybox').then(({mountGreybox})=>{
      if (signal.aborted) return
      return mountGreybox(root,exit,losses,{
        rocky,react:()=>game.director.react('fight',performance.now()),
        result:won=>{
          root.replaceChildren(shell)
          if (rocky) {game.complete();begin();return}
          const after=()=>{if(won)auditor();else {losses++;ending('lose')}}
          if(live)begin(after)
          else after()
        },
      })
    }).catch(()=>show('Arena unavailable','',[['Title',exit]]))
  }
  function auditor() {
    label.textContent='Audit'
    score('tension')
    const clock = new Audit(performance.now())
    const select=(value?:Verdict)=>{
      const answer=clock.decide(performance.now(),value)
      if (answer) ending(answer)
    }
    const replies: Verdict[]=['neha','self','silence']
    show(dialogue.ask,'',replies.map((answer,i)=>[dialogue.replies[i]!,()=>select(answer)]))
    const counter=panel.querySelector('p')!
    function tick() {
      if (!counter.isConnected) return
      const seconds=clock.seconds(performance.now())
      counter.textContent=seconds+' s'
      if (!seconds) select()
      else requestAnimationFrame(tick)
    }
    tick()
  }
  function ending(result:Verdict|'walk'|'lose') {
    if(!live){
      removeOffice?.()
      removeOffice=undefined
      world.replaceChildren()
    }
    panel.replaceChildren()
    score('office')
    const victory=result!=='walk' && result!=='lose'
    label.textContent= victory?'Victory':result==='walk'?'Walk Away':'Defeat'
    const finish=()=>{
      const buttons:[string,()=>void][]=[['Title',exit],['Replay choice',()=>{
        finale='office'
        losses=0
        label.textContent=chapters[5]!
        challenge()
      }]]
      if (result==='lose') buttons.unshift(['Rematch',()=>fight(false)])
      show(label.textContent!,'',buttons)
    }
    say(endings[result]!,()=>{
      if (!victory) return finish()
      if(live)finale='reveal'
      say(endings.chair!,()=>{
        if(live)finale='run'
        label.textContent='Credits'
        say(endings.credits!,()=>{
          score('tension')
          label.textContent='Post-credit'
          say(endings.sting!,finish)
        })
      })
    })
  }
  if(!live) settings()
  else begin()
}
