import { TerminalFile } from './file'
import { FileSystem } from './filesystem'

const HOME = '/home/guest'

function createFileSystem() {
  const readme = 'Welcome! \n' +
    'Common commands such as ls, cd, cat, pwd works. ls accepts flags such as -a, -t, -l, -S. \n' +
    'cat respects file permissions. \n' +
    'These commands are implemented in typescript for fun.'
  const README = new TerminalFile('README', '-rw-r--r--.', readme, new Date('May 2 2016'), 'guest', 'guest', false)
  const cakeIsALie = new TerminalFile('?', '-rw-rw----.', 'the cake is a lie', new Date('June 9 2016'), 'admin', 'admin', false)
  const guestHome = new TerminalFile('guest', 'drwxr-xr-x.', [README], new Date(), 'guest', 'guest', true)
  const adminHome = new TerminalFile('admin', 'drwxr-xr-x.', [cakeIsALie], new Date('Feb 16 2016'), 'admin', 'admin', true)
  const home = new TerminalFile('home', 'drwxr-xr-x.', [guestHome, adminHome], new Date('Feb 3 2016'), 'root', 'root', true)
  const root = new TerminalFile('/', 'drwxr-xr-x.', [home], new Date('July 3 2013'), 'root', '502', true)
  return new FileSystem([root, home, guestHome], root, { name: 'guest', group: 'guest' })
}
const fs = createFileSystem()

export function prompt() {
  const path = fs.pwd()
  return path === HOME ? '~' : path
}

export function pwd() {
  return fs.pwd()
}

export function cd(path = HOME) {
  return fs.cd(path) ? '' : 'No such directory!'
}

export function ls(...args: string[]) {
  let flags = ''
  let path = ''
  for (const arg of args) {
    if (arg.startsWith('-')) flags += arg.slice(1)
    else path = arg
  }
  return fs.ls(path, flags) ?? 'No such file or directory!'
}

export function cat(path?: string) {
  if (!path) return 'Usage: cat <file>, for example cat README'
  try {
    return fs.cat(path)
  } catch (error) {
    return error instanceof Error ? error.message : String(error)
  }
}
