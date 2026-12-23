import { customCommands, SectionCommands } from './config'
import { prompt } from './lib/shell'
import { element, identity, renderResume, sections } from './lib/resume'

export function mount(data: unknown) {
  const input = document.querySelector<HTMLInputElement>('#command')!
  const form = document.querySelector('form')!
  const cwd = document.querySelector('#cwd')!
  const log = document.querySelector('#log')!
  const suggestions = document.querySelector('#suggestions')!
  const finePointer = window.matchMedia('(pointer: fine)')
  const info = identity(data)
  document.querySelector('h1')!.textContent = info.name || 'Terminal Résumé'
  document.title = [info.name, info.label, 'Terminal Résumé'].filter(Boolean).join(' · ')
  document.querySelector('#role')!.textContent = info.label
  document.querySelector('#location')!.textContent = info.location
  if (!info.name) document.querySelector('.welcome')!.remove()
  document.querySelector('#paper')!.append(renderResume(data))
  document.querySelector('#print')!.addEventListener('click', () => window.print())

  const groups = new Map(SectionCommands.map(command => [command.name, command.sections]))
  groups.set('resume', [...sections])
  for (const key of sections) groups.set(key, [key])
  const menu = new Map(SectionCommands.map(command => [command.name, command.helpText]))
  menu.set('resume', 'View the full résumé')
  menu.set('help', 'List all commands')
  const help = new Map(menu)
  help.set('clear', 'Clear terminal output')
  help.set('print', 'Print or save as PDF')
  help.set('about', 'About this site')
  for (const [key, { helpText }] of Object.entries(customCommands)) help.set(key, helpText)
  const names = [...new Set([...help.keys(), ...groups.keys()])]

  function buttons(commands: Map<string, string>) {
    const fragment = document.createDocumentFragment()
    for (const [name, description] of commands) {
      const button = element('button', '', 'shortcut')
      button.append(element('strong', name), element('span', description), element('b', '↵'))
      button.addEventListener('click', () => run(name))
      fragment.append(button)
    }
    return fragment
  }
  document.querySelector('#menu')!.append(buttons(menu))

  const history: string[] = []
  let cursor = 0
  let draft = ''
  function run(raw: string) {
    const command = raw.trim().toLowerCase()
    input.value = draft = suggestions.textContent = ''
    if (finePointer.matches) input.focus({ preventScroll: true })
    else input.blur()
    if (!command) return
    if (history.at(-1) !== raw) history.push(raw)
    cursor = history.length
    if (command === 'clear') {
      log.replaceChildren()
      form.scrollIntoView({ block: 'nearest' })
      return
    }

    const output = element('div', '', 'result')
    output.append(element('div', '❯ ' + raw, 'echo'))
    const keys = groups.get(command)
    const [typedName = '', ...args] = raw.trim().split(/\s+/)
    const name = typedName.toLowerCase()
    if (keys) {
      const content = renderResume(data, keys)
      output.append(content.childElementCount ? content : 'No entries for this command.')
    } else if (command === 'help') {
      output.append(buttons(help), element('p', 'Individual sections: ' + sections.join(', ')))
    } else if (command === 'about') {
      output.append('Built with terminal-resume and JSON Resume.')
    } else if (command === 'print') {
      window.print()
    } else if (Object.hasOwn(customCommands, name)) {
      const text = customCommands[name]!.run(...args)
      if (text) output.append(element('p', text))
      cwd.textContent = prompt()
    } else {
      output.append('Unknown command. Type help to list available commands.')
    }
    log.append(output)
    // Show the start of a long result instead of jumping past it to the prompt.
    // The form is sticky, so compare against its top edge rather than the viewport.
    if (output.getBoundingClientRect().bottom > form.getBoundingClientRect().top) {
      output.scrollIntoView({ block: 'start' })
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault()
    run(input.value)
  })
  input.addEventListener('input', () => {
    suggestions.textContent = ''
    cursor = history.length
  })
  input.addEventListener('keydown', event => {
    if (event.isComposing || event.altKey || event.metaKey || event.shiftKey) return
    if (event.ctrlKey) {
      if (event.key.toLowerCase() !== 'l') return
      event.preventDefault()
      run('clear')
    } else if (event.key === 'Tab' && input.value.trim()) {
      const prefix = input.value.trim().toLowerCase()
      const matches = names.filter(name => name.startsWith(prefix))
      if (!matches.length || names.includes(prefix) || suggestions.textContent) return
      event.preventDefault()
      if (matches.length === 1) input.value = matches[0]!
      else suggestions.textContent = matches.join('   ')
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      suggestions.textContent = ''
      if (cursor === history.length) draft = input.value
      cursor = Math.max(0, Math.min(history.length, cursor + (event.key === 'ArrowUp' ? -1 : 1)))
      input.value = history[cursor] ?? draft
    } else if (event.key === 'Escape') {
      input.value = suggestions.textContent = ''
      cursor = history.length
    }
  })
  if (finePointer.matches) input.focus({ preventScroll: true })
}
