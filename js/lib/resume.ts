export const sections = [
  'basics', 'work', 'volunteer', 'education', 'skills', 'projects', 'awards',
  'certificates', 'publications', 'languages', 'interests', 'references'
] as const
export type Section = typeof sections[number]

export function element<K extends keyof HTMLElementTagNameMap>(
  tag: K, text = '', className = ''
) {
  const node = document.createElement(tag)
  node.textContent = text
  if (className) node.className = className
  return node
}

type Entry = Record<string, unknown>
function record(value: unknown): value is Entry {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}
function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}
function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}
function joined(values: unknown[], separator = ', ') {
  return values.map(text).filter(Boolean).join(separator)
}

export function identity(data: unknown) {
  const basics = record(data) && record(data.basics) ? data.basics : {}
  const location = record(basics.location) ? basics.location : {}
  return {
    name: text(basics.name), label: text(basics.label),
    location: joined([location.city, location.region, location.countryCode])
  }
}

const month = new Intl.DateTimeFormat('en-US', {
  month: 'short', year: 'numeric', timeZone: 'UTC'
})
export function formatDate(value: unknown) {
  const input = text(value)
  if (!/^\d{4}-\d{2}(-\d{2})?$/.test(input)) return input
  const date = new Date(input)
  return Number.isFinite(date.valueOf()) && date.toISOString().startsWith(input)
    ? month.format(date) : input
}

function website(value: string) {
  const candidate = /^[\w-]+(\.[\w-]+)+([/?#]|$)/.test(value) ? 'https://' + value : value
  if (!/^https?:\/\//i.test(candidate) || !URL.canParse(candidate)) return ''
  return new URL(candidate).href
}

function renderEntry(key: Section, item: Entry) {
  const article = element('article')
  const field = (name: string) => text(item[name])
  const keywords = joined(list(item.keywords))
  const start = formatDate(item.startDate)
  const end = formatDate(item.endDate)
  const dates = start ? start + ' – ' + (end || 'present') : end

  function row(left: string, right = '', style = '') {
    if (!left && !right) return
    const line = element('p', '', style)
    if (left) line.append(element('span', left))
    if (right) line.append(element('span', right, 'detail'))
    article.append(line)
  }
  function contact(label: string, value: string, href = '') {
    if (!value) return
    const line = element('p')
    if (label) line.append(element('strong', label + ': '))
    if (href) {
      const link = element('a', value)
      link.href = href
      line.append(link)
    } else line.append(value)
    article.append(line)
  }
  function bullets(value: unknown) {
    const ul = element('ul')
    for (const point of list(value).map(text).filter(Boolean)) ul.append(element('li', point))
    if (ul.childElementCount) article.append(ul)
  }

  const name = field('name')
  const url = field('url') || field('website')
  switch (key) {
    case 'basics': {
      row(name, '', 'title')
      row(field('label'), identity({ basics: item }).location)
      const email = field('email')
      const phone = field('phone')
      contact('Email', email, 'mailto:' + encodeURIComponent(email).replace('%40', '@'))
      contact('Phone', phone, 'tel:' + phone.replace(/[^+0-9]/g, ''))
      contact('Website', url, website(url))
      for (const profile of list(item.profiles).filter(record)) {
        const link = text(profile.url)
        contact(text(profile.network), text(profile.username) || link, website(link))
      }
      row(field('summary'))
      return article
    }
    case 'work':
    case 'volunteer':
      row(name || field('organization') || field('company'), field('location'), 'title')
      row(field('position'), dates, 'role')
      row(field('description'))
      break
    case 'education': {
      row(field('institution'), dates, 'title')
      const score = field('score') || field('gpa')
      row(joined([item.studyType, item.area], ' in '), score && 'GPA: ' + score)
      bullets(item.courses)
      break
    }
    case 'projects':
      row(name, dates, 'title')
      row(field('entity'))
      row(joined(list(item.roles)), field('type'), 'role')
      row(field('description'))
      break
    case 'awards':
      row(field('title'), formatDate(item.date), 'title')
      row(field('awarder'))
      break
    case 'certificates':
      row(name, formatDate(item.date), 'title')
      row(field('issuer'))
      break
    case 'publications':
      row(name, formatDate(item.releaseDate), 'title')
      row(field('publisher'))
      break
    case 'languages':
      row(field('language'), field('fluency'))
      return article
    case 'interests':
    case 'skills':
      row(name, field('level'), 'title')
      row(keywords)
      return article
    case 'references':
      row(name, '', 'title')
      row(field('reference'))
      return article
  }
  contact('', url, website(url))
  row(field('summary'))
  bullets(item.highlights)
  row(keywords)
  return article
}

export function renderResume(data: unknown, keys: readonly Section[] = sections) {
  const output = document.createDocumentFragment()
  if (!record(data)) return output
  for (const key of keys) {
    const entries = key === 'basics' ? [data[key]] : list(data[key])
    const section = element('section')
    for (const item of entries.filter(record)) {
      const article = renderEntry(key, item)
      if (article.childElementCount) section.append(article)
    }
    if (section.childElementCount) {
      section.prepend(element('h2', key))
      output.append(section)
    }
  }
  return output
}
