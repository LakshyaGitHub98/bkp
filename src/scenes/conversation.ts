import copy from '../content/office.json'
import { Errands, staff } from '../core/errands'
import { effect } from '../services/audio'
import { portrait } from './portrait'

export function conversation(view: HTMLElement, tasks: Errands, index: number, time: number, close: () => void) {
  const person = copy.people[index]!
  const dialog = document.createElement('dialog')
  dialog.className = 'conversation'
  dialog.innerHTML = '<canvas></canvas><article><small></small><h2></h2><p></p><div></div></article>'
  dialog.querySelector('h2')!.textContent = person.name
  dialog.querySelector('small')!.textContent = person.role
  const text = dialog.querySelector('p')!
  const buttons = dialog.querySelector('div')!
  view.append(dialog)
  dialog.showModal()
  const dispose = portrait(dialog.querySelector('canvas')!, staff[index]!.id)
  dialog.onclose = () => {
    dispose()
    dialog.remove()
    close()
  }

  function option(label: string, action: () => void) {
    const button = document.createElement('button')
    button.textContent = label
    button.onclick = action
    buttons.append(button)
  }

  function complete() {
    text.textContent = person.done
    buttons.replaceChildren()
    option(copy.back, () => dialog.close())
    buttons.querySelector('button')!.focus()
  }

  if (tasks.done.has(index) || tasks.finish(index)) {
    complete()
    return
  }
  text.textContent = tasks.active.has(index) ? person.reply! : person.intro
  if (person.answers) {
    person.answers.forEach((answer, choice) => option(answer, () => {
      if (tasks.finish(index, choice)) {
        effect('grab')
        complete()
      } else text.textContent = person.wrong!
    }))
  } else if (!tasks.active.has(index)) {
    option(copy.accept, () => {
      tasks.accept(index, time)
      effect('grab')
      dialog.close()
    })
  }
  option(copy.leave, () => dialog.close())
  buttons.querySelector('button')!.focus()
}
