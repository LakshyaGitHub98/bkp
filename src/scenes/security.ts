import { frames } from '../content/night-shift'
import { timing } from '../content/reactions'

export function security(host: HTMLElement, signal: AbortSignal, inspect=false) {
  host.innerHTML = `<div class="feed">
  <svg viewBox="0 0 320 185" aria-label="Desk 14 camera">
    <path fill="#697479" d="M0 0h320v185H0z"/>
    <path fill="#a6afaf" d="M0 20h320v65H0z"/>
    <path stroke="#364349" stroke-width="5" d="M0 83h320M65 20v64M270 20v64"/>
    <path fill="#354547" d="M0 135l320-30v80H0z"/>
    <path fill="#0b1f22" d="M198 46h107v65H198zM244 109h12v17h-12z"/>
    <text x="206" y="78" font-size="10" fill="#bdece7">CLIENT / 14</text>
    <g class="hood">
      <path d="M62 185l11-73q5-19 27-21Q78 38 128 33q38 1 38 54l18 13 16 85" fill="#475156"/>
      <path d="M128 36q33 0 35 47l-13 13-19-10 12-22z" fill="#1a252a"/>
      <path d="M86 97q28 16 65 1M103 56l-5 20 17 11" fill="none" stroke="#69757a" stroke-width="3"/>
      <g class="arm">
        <path d="M146 117l38 15 27-17" fill="none" stroke="#56656a" stroke-width="21" stroke-linecap="round"/>
        <ellipse cx="195" cy="122" rx="6" ry="4" fill="#473626"/>
        <path fill="#d3d1b8" d="M206 94h21l-3 25h-15z"/>
      </g>
    </g>
    <text x="10" y="15" font-size="10" fill="white">● REC   CAM 04    THU</text>
    <text class="stamp" x="236" y="15" font-size="10" fill="white"></text>
  </svg>
  <small></small></div>`
  const info = host.querySelector('small')!
  const stamp = host.querySelector('.stamp')!
  const arm = host.querySelector<SVGGElement>('.arm')!
  const hood = host.querySelector<SVGGElement>('.hood')!
  let paused = false
  let frame = 0
  const start = performance.now()
  function tick() {
    if (signal.aborted || !stamp.isConnected) return
    if (!paused) {
      const t = ((performance.now()-start)%timing.recording)/timing.recording
      frame = Math.floor(t*3)
      stamp.textContent = '03:12:0'+Math.floor(t*6)
      hood.setAttribute('transform','translate('+Math.min(0,(t-.19)*600)+' 0)')
      arm.setAttribute('transform','rotate('+(-39*Math.max(0,Math.sin((t-.26)*6.6)))+' 146 117)')
    }
    requestAnimationFrame(tick)
  }
  tick()
  if (inspect) {
    const pause = document.createElement('button')
    pause.textContent = 'Pause CCTV'
    pause.onclick = () => {
      paused = !paused
      pause.textContent = paused ? 'Play CCTV' : 'Pause CCTV'
      info.textContent = paused ? frames[frame]! : ''
    }
    host.append(pause)
  }
  return () => paused ? frame : undefined
}
