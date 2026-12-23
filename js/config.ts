import type { Section } from './lib/resume'
import { cat, cd, ls, pwd } from './lib/shell'

export const SectionCommands: { name: string, helpText: string, sections: Section[] }[] = [
  { name: 'whoami', helpText: 'Profile, education & skills',
    sections: ['basics', 'education', 'languages', 'skills', 'interests', 'references'] },
  { name: 'experience', helpText: 'Work & volunteering', sections: ['work', 'volunteer'] },
  { name: 'achievements', helpText: 'Awards, certificates, publications & projects',
    sections: ['awards', 'certificates', 'publications', 'projects'] }
]

// Arguments are split on whitespace and keep their case.
export const customCommands: Record<string, { helpText: string, run: (...args: string[]) => string }> = {
  ls: { helpText: 'List files', run: ls },
  cd: { helpText: 'Change directory', run: cd },
  cat: { helpText: 'Print a file, try cat README', run: cat },
  pwd: { helpText: 'Print the current directory', run: pwd }
}
