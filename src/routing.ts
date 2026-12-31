export type Route =
  | { view: 'home'; section: string | null }
  | { view: 'note'; id: string }
  | { view: 'missing-note'; id: string }

export function parseHash(hash: string, noteIds: readonly string[]): Route {
  const noteMatch = hash.match(/^#\/notes\/([a-z0-9-]+)$/)
  if (noteMatch) {
    const id = noteMatch[1]
    return noteIds.includes(id) ? { view: 'note', id } : { view: 'missing-note', id }
  }

  if (hash.startsWith('#/')) {
    return { view: 'home', section: null }
  }

  const section = hash.startsWith('#') && hash.length > 1 ? hash.slice(1) : null
  return { view: 'home', section }
}

export function noteHref(id: string) {
  return `#/notes/${id}`
}
