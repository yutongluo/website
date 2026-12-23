// @vitest-environment jsdom
import { describe, expect, test } from 'vitest'
import { formatDate, renderResume, sections, type Section } from '../js/lib/resume'

const fields: Record<Section, Record<string, unknown>> = {
  basics: { name: 'Ada', label: 'Coder', location: { city: 'Ottawa' }, email: 'ada@example.com',
    phone: '+1 555', profiles: [{ network: 'Code', username: 'abc', url: 'https://example.com/' }],
    summary: 'Hello', url: 'https://ada.example.com' },
  work: { name: 'Team', position: 'Lead', location: 'Remote', description: 'Company',
    summary: 'Summary', highlights: ['Promoted'], url: 'https://example.com' },
  volunteer: { organization: 'Library', position: 'Reader', highlights: ['Mentored'] },
  projects: { name: 'Demo', entity: 'School', roles: ['Owner', 'Tester'], description: 'Game',
    keywords: ['Code'], highlights: ['Published'], type: 'App' },
  education: { institution: 'College', studyType: 'MSc', area: 'Arts', score: '4.0', courses: ['Design'] },
  skills: { name: 'Frontend', level: 'Master', keywords: ['CSS', 'HTML'] },
  languages: { language: 'French', fluency: 'Native' },
  interests: { name: 'Hiking', keywords: ['Alps'] },
  references: { name: 'Tim', reference: 'Excellent!' },
  awards: { title: 'Prize', awarder: 'Academy', summary: 'Winner', date: '2012' },
  certificates: { name: 'Certificate', issuer: 'School', date: '2025' },
  publications: { name: 'Paper', publisher: 'Journal', releaseDate: '2020', summary: 'Abstract' }
}

function values(entry: unknown): string[] {
  if (typeof entry === 'string') return [entry]
  return Object.values(entry as object).flatMap(values)
}

describe.each(sections)('%s', key => {
  function render(item: unknown) {
    return renderResume({ [key]: key === 'basics' ? item : [null, item, {}] })
  }
  test('displays supplied fields once under a single heading', () => {
    const output = render(fields[key])
    expect(output.querySelector('h2')?.textContent).toBe(key)
    expect(output.querySelectorAll('article')).toHaveLength(1)
    for (const value of values(fields[key])) {
      if (value !== 'https://example.com/') expect(output.textContent).toContain(value)
    }
  })
  test('supports a minimal entry', () => {
    const first = Object.entries(fields[key]).slice(0, 1)
    expect(render(Object.fromEntries(first)).querySelector('article')?.textContent).toBe(first[0]![1])
  })
  test('skips missing, empty and malformed entries', () => {
    for (const item of [null, [], {}, 42, { name: ' ', highlights: 2, profiles: 'bad' }]) {
      expect(render(item).childElementCount).toBe(0)
    }
  })
})

test.each(['education', 'work', 'volunteer', 'projects'])('%s date ranges', key => {
  const range = (endDate?: string) =>
    renderResume({ [key]: [{ startDate: '2020-02-29', endDate }] }).textContent
  expect(range()).toContain('Feb 2020 – present')
  expect(range('')).toContain('Feb 2020 – present')
  expect(range('2022-06')).toContain('Feb 2020 – Jun 2022')
})
test.each(['2020', '2023-02-29', '2024-13', 'Spring 2020'])('preserves %s', date => {
  expect(formatDate(date)).toBe(date)
})
test('renders long words, literal markup and multiline bullets without parsing or truncating', () => {
  const word = 'Z'.repeat(10000)
  const line = '<img src=x> [[b;red;]hello]\n  next'
  const result = renderResume({ work: [{ name: word, position: word, location: word, highlights: [word, line] }] })
  expect(result.querySelector('img')).toBeNull()
  expect(result.querySelectorAll('li')[0]?.textContent).toBe(word)
  expect(result.querySelectorAll('li')[1]?.textContent).toBe(line)
})
test('creates contact and profile links and leaves unsafe URLs as text', () => {
  const output = renderResume({ basics: fields.basics, projects: [
    { url: 'javascript:alert(1)' }, { url: 'example.com/demo' }, { url: 'data:text/html,hi' }
  ] })
  expect([...output.querySelectorAll('a')].map(a => a.href)).toEqual([
    'mailto:ada@example.com', 'tel:+1555', 'https://ada.example.com/',
    'https://example.com/', 'https://example.com/demo'
  ])
})
