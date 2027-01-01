import { effect, announce, prepareShot, winningShot, shotPlaying, speakLine } from '../services/audio'
import balance from '../content/balance.json'
import strings from '../content/strings.hi.json'
import { Combat, type Evidence, type Outcome } from '../core/combat'
import { createArena } from './arena'

function required<T extends HTMLElement>(parent: HTMLElement, selector: string) {
  const element = parent.querySelector<T>(selector)
  if (!element) throw new Error('Missing fight element: ' + selector)
  return element
}

export async function mountFight(root: HTMLElement, meter: number, losses: number, finish: (outcome: Outcome) => void, evidence?: Evidence) {
  root.innerHTML = `
    <div class="fight">
      <div class="hud">
        <label>YOU <span data-player></span><progress data-player-hp aria-label="Your health"></progress></label>
        <label>BOSS <span data-boss></span><progress data-boss-hp aria-label="Boss health"></progress></label>
      </div>
      <div class="arena" data-arena></div>
      <div class="status">
        <p class="eyebrow" data-phase></p>
        <p data-cue aria-live="polite"></p>
      </div>
      <label class="meter">FRUSTRATION <span data-meter></span><progress data-frustration aria-label="Frustration"></progress></label>
      <div class="controls">
        <button type="button" data-attack>Attack <small>J · tap or hold</small></button>
        <button type="button" data-block>Block <small>K · hold</small></button>
        <button type="button" data-special>Blast <small>L · full meter</small></button>
      </div>
      <p class="fight-note" data-recovery></p>
    </div>
  `
  prepareShot(evidence?.recording)
  const combat = new Combat(meter, losses, evidence)
  const arena = required(root, '[data-arena]')
  const player = required(root, '[data-player]')
  const boss = required(root, '[data-boss]')
  const frustration = required(root, '[data-meter]')
  const phase = required(root, '[data-phase]')
  const cue = required(root, '[data-cue]')
  const recovery = required(root, '[data-recovery]')
  const playerHp = required<HTMLProgressElement>(root, '[data-player-hp]')
  const bossHp = required<HTMLProgressElement>(root, '[data-boss-hp]')
  const meterBar = required<HTMLProgressElement>(root, '[data-frustration]')
  const attack = required<HTMLButtonElement>(root, '[data-attack]')
  const block = required<HTMLButtonElement>(root, '[data-block]')
  const special = required<HTMLButtonElement>(root, '[data-special]')
  playerHp.max = bossHp.max = balance.maxHp
  meterBar.max = balance.maxMeter
  const events = new AbortController()
  const options = { signal: events.signal }
  let heldSince: number | undefined
  let showOutcomeAt: number | undefined
  let elapsed = 0
  let previousDisplay = ''

  let lastSignal = 0
  let recordingPlayed = false
  function paint() {
    if (combat.feedback && combat.feedbackUntil !== lastSignal) {
      lastSignal = combat.feedbackUntil
      if (combat.outcome === 'win') winningShot()
      else if (combat.phase === 2 && evidence?.recording && !recordingPlayed) {
        recordingPlayed = true
        speakLine('speaker','proof')
      } else if (!combat.assisting) {
        effect(combat.feedback)
        if (combat.feedback === 'special') announce('combo')
      }
    }
    const remaining = Math.max(0, Math.ceil((combat.readyAt - combat.elapsed) / 100) / 10)
    const charged = heldSince !== undefined && combat.elapsed - heldSince >= balance.holdMs
    const display = [combat.playerHp, combat.bossHp, combat.meter, combat.phase, combat.warning,
      combat.assisting, combat.feedback, combat.blocking, combat.canAttack, combat.canSpecial, remaining, charged, heldSince].join()
    if (display === previousDisplay) return
    previousDisplay = display
    player.textContent = String(playerHp.value = combat.playerHp)
    boss.textContent = String(bossHp.value = combat.bossHp)
    frustration.textContent = String(meterBar.value = combat.meter) + '%'
    const phaseText = strings.phases[combat.phase]!
    phase.textContent = (combat.phase + 1) + ' / 3   ·   ' + phaseText.title
    cue.classList.toggle('warning', combat.warning)
    let cueText = 'Time a late block for zero damage.'
    if (combat.warning) cueText = combat.blocking ? "Shield up · Keep holding" : "Block now · " + phaseText.attack
    else if (combat.assisting) cueText = strings.proof[combat.phase]!
    else if (combat.feedback === "block" && combat.perfectBlock) cueText = "Perfect block! +" + balance.perfectBlockMeter + "% meter"
    else if (combat.feedback === 'hit') cueText = phaseText.attack + ' landed!'
    else if (combat.feedback) cueText = strings.feedback[combat.feedback]
    if (cue.textContent !== cueText) cue.textContent = cueText
    attack.setAttribute('aria-disabled', String(!combat.canAttack))
    block.setAttribute('aria-pressed', String(combat.blocking))
    special.setAttribute('aria-disabled', String(!combat.canSpecial))
    if (charged) recovery.textContent = "Smash ready · Release now!"
    else if (heldSince !== undefined) recovery.textContent = 'Hold for smash · Release for slap'
    else if (remaining > 0) recovery.textContent = 'Attack ready in ' + remaining + 's'
    else recovery.textContent = 'Tap for slap · Hold for smash'
  }

  function holdAttack() {
    if (heldSince === undefined && combat.canAttack) heldSince = combat.elapsed
    paint()
  }

  function releaseAttack() {
    if (heldSince !== undefined) combat.attack(combat.elapsed - heldSince)
    heldSince = undefined
    paint()
  }

  function setBlock(active: boolean) {
    combat.blocking = active
    paint()
  }

  function clearInputs() {
    heldSince = undefined
    setBlock(false)
  }

  function bindHold(button: HTMLButtonElement, press: () => void, release: () => void, cancel: () => void) {
    button.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return
      button.setPointerCapture(event.pointerId)
      press()
    }, options)
    button.addEventListener('pointerup', release, options)
    button.addEventListener('lostpointercapture', cancel, options)
  }

  bindHold(attack, holdAttack, releaseAttack, () => { heldSince = undefined; paint() })
  bindHold(block, () => setBlock(true), () => setBlock(false), () => setBlock(false))
  attack.addEventListener('click', (event) => {
    if (event.detail === 0) combat.attack(0)
    paint()
  }, options)
  special.addEventListener('click', () => { combat.special(); paint() }, options)

  function handleKeys(event: KeyboardEvent) {
    const key = event.key.toLowerCase()
    const held = event.type === 'keydown'
    if (held && key === 'tab') clearInputs()
    const focusedBlock = event.target === block && (key === ' ' || key === 'enter')
    const focusedAttack = event.target === attack && (key === ' ' || key === 'enter')
    if (!focusedBlock && !focusedAttack && !['j', 'k', 'l'].includes(key)) return
    event.preventDefault()
    if (event.repeat) return
    if (key === 'k' || focusedBlock) setBlock(held)
    if (key === 'j' || focusedAttack) {
      if (held) holdAttack()
      else releaseAttack()
    }
    if (key === 'l' && held) {
      combat.special()
      paint()
    }
  }

  window.addEventListener('keydown', handleKeys, options)
  window.addEventListener('keyup', handleKeys, options)
  window.addEventListener('blur', clearInputs, options)

  const destroy = await createArena(arena, combat, () => heldSince === undefined ? 0 : Math.min(1, (combat.elapsed - heldSince) / balance.holdMs), (delta) => {
    elapsed += delta
    combat.advance(delta)
    paint()
    if (combat.outcome) {
      showOutcomeAt ??= elapsed + (combat.outcome === "win" ? balance.finalShotMs : balance.feedbackMs)
      // Browser playback can start later than the strike, especially on phones.
      const waiting = combat.outcome === 'win' && shotPlaying() &&
        elapsed - showOutcomeAt < balance.shotTimeoutMs - balance.finalShotMs
      if (elapsed >= showOutcomeAt && !waiting) {
        events.abort()
        destroy()
        queueMicrotask(() => { if (combat.outcome) finish(combat.outcome) })
      }
    }
  })

  paint()
  attack.focus()
}
