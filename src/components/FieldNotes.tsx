import { useState } from 'react'
import { notes, seriesMeta, type SeriesId } from '../data/content'
import { noteHref } from '../routing'

const filters: Array<{ id: 'all' | SeriesId; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI tools' },
  { id: 'react', label: 'React' },
  { id: 'build', label: 'Offline' },
]

export function FieldNotes() {
  const [filter, setFilter] = useState<'all' | SeriesId>('all')
  const visible = notes.filter((note) => filter === 'all' || note.series === filter)

  return (
    <section className="section" id="field-notes" aria-labelledby="notes-title">
      <div className="shell">
        <div className="section-head">
          <h2 id="notes-title">Notes</h2>
        </div>
        <div className="filters" role="group" aria-label="Filter notes by topic">
          {filters.map((item) => (
            <button
              key={item.id}
              className="filter-btn"
              type="button"
              data-series={item.id === 'all' ? undefined : item.id}
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="note-grid">
          {visible.map((note) => (
            <a key={note.id} className="note-card" href={noteHref(note.id)}>
              <span className={`meta series-${note.series}`}>{seriesMeta[note.series].tag}</span>
              <h3>{note.title}</h3>
              <p>{note.hook}</p>
              <span className="open-note">Read, {note.readTime === '1 min' ? '1 minute' : note.readTime}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
