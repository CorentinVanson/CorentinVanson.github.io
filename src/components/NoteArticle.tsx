import { useEffect, useRef, useState } from 'react'
import { notes, seriesMeta, type Note, type NoteBlock } from '../data/content'
import type { ReadZone } from '../data/mascots'
import type { LookAt } from '../rig/types'
import { noteHref } from '../routing'
import { CodeBlock } from './CodeBlock'
import { MascotCompanion } from './MascotCompanion'
import { RichText } from './RichText'

type NoteArticleProps = {
  note: Note
}

const zoneByBlock: Record<NoteBlock['type'], ReadZone> = {
  tldr: 'intro',
  p: 'aside',
  compare: 'compare',
  rules: 'rules',
  code: 'code',
}

export function NoteArticle({ note }: NoteArticleProps) {
  const [progress, setProgress] = useState(0)
  const [zone, setZone] = useState<ReadZone>('intro')
  const [copied, setCopied] = useState(false)
  const [lookAt, setLookAt] = useState<LookAt>('left')
  const titleRef = useRef<HTMLHeadingElement>(null)
  const copyTimer = useRef<number | null>(null)
  const index = notes.findIndex((item) => item.id === note.id)
  const previous = index > 0 ? notes[index - 1] : null
  const next = index < notes.length - 1 ? notes[index + 1] : null
  const series = seriesMeta[note.series]
  const activeZone: ReadZone = copied ? 'copied' : zone

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    titleRef.current?.focus()
    document.title = `${note.title} — Corentin Vanson`

    let lastY = window.scrollY
    let glanceTimer = 0
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0)
      const delta = window.scrollY - lastY
      lastY = window.scrollY
      if (delta > 8) {
        setLookAt('down')
        window.clearTimeout(glanceTimer)
        glanceTimer = window.setTimeout(() => setLookAt('left'), 700)
      }
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      document.title = 'Corentin Vanson'
      if (copyTimer.current) window.clearTimeout(copyTimer.current)
      window.clearTimeout(glanceTimer)
    }
  }, [note.id, note.title])

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-read-zone]'))
    if (nodes.length === 0) return

    const visible = new Map<Element, number>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.set(entry.target, entry.intersectionRatio)
          else visible.delete(entry.target)
        }

        const atBottom =
          window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 12
        if (atBottom) {
          setZone('close')
          return
        }

        const line = window.innerHeight * 0.36
        let best: ReadZone = 'intro'
        let bestDistance = Number.POSITIVE_INFINITY
        for (const node of nodes) {
          if (!visible.has(node)) continue
          const distance = Math.abs(node.getBoundingClientRect().top - line)
          if (distance < bestDistance) {
            const value = node.getAttribute('data-read-zone') as ReadZone | null
            if (value) {
              best = value
              bestDistance = distance
            }
          }
        }
        if (bestDistance < Number.POSITIVE_INFINITY) setZone(best)
      },
      { rootMargin: '-28% 0px -42% 0px', threshold: [0, 0.15, 0.35, 0.6, 1] },
    )

    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [note.id])

  function handleCopied() {
    setCopied(true)
    if (copyTimer.current) window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={`article-page series-${note.series}`}>
      <a className="skip-link" href="#article-body">
        Skip to article
      </a>
      <header className="article-bar">
        <div className="article-bar-inner">
          <a className="article-back" href="#field-notes">
            ← Back to notes
          </a>
          <span className={`meta series-${note.series}`}>{series.tag}</span>
        </div>
        <div className="article-progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${progress})` }} />
        </div>
      </header>

      <div className="article-layout">
        <article className="article-shell">
          <header className="article-hero" data-read-zone="intro">
            <div>
              <p className={`meta series-${note.series}`}>
                {series.tag} · {note.readTime === '1 min' ? '1 minute' : note.readTime}
              </p>
              <h1 ref={titleRef} tabIndex={-1}>
                {note.title}
              </h1>
              <p className="article-hook">{note.hook}</p>
            </div>
          </header>

          <div className="article-body" id="article-body">
            {note.blocks.map((block, blockIndex) => (
              <div key={`${note.id}-${blockIndex}`} data-read-zone={zoneByBlock[block.type]}>
                <NoteBlockView
                  block={block}
                  series={note.series}
                  onCopied={handleCopied}
                />
              </div>
            ))}
          </div>

          <nav className="article-pager" aria-label="Note navigation" data-read-zone="close">
            {previous ? (
              <a href={noteHref(previous.id)}>
                <span className="meta">Previous</span>
                <strong>{previous.title}</strong>
              </a>
            ) : (
              <a href="#field-notes">
                <span className="meta">All notes</span>
                <strong>Notes</strong>
              </a>
            )}
            <a className="article-home" href="#top">
              Back to the top
            </a>
            {next ? (
              <a href={noteHref(next.id)}>
                <span className="meta">Next</span>
                <strong>{next.title}</strong>
              </a>
            ) : (
              <a href="#field-notes">
                <span className="meta">All notes</span>
                <strong>Notes</strong>
              </a>
            )}
          </nav>
        </article>

        <MascotCompanion series={note.series} zone={activeZone} variant="margin" lookAt={lookAt} />
      </div>

      <MascotCompanion series={note.series} zone={activeZone} variant="dock" lookAt={lookAt} />
    </div>
  )
}

function NoteBlockView({
  block,
  series,
  onCopied,
}: {
  block: NoteBlock
  series: Note['series']
  onCopied: () => void
}) {
  if (block.type === 'tldr') {
    return (
      <aside className={`tldr series-rule-${series}`}>
        <p className="meta">Summary</p>
        <p>
          <RichText text={block.text} />
        </p>
      </aside>
    )
  }

  if (block.type === 'p') {
    return (
      <p className="article-p">
        <RichText text={block.text} />
      </p>
    )
  }

  if (block.type === 'rules') {
    return (
      <ol className="article-rules">
        {block.items.map((item, index) => (
          <li key={item.lead}>
            <span className="meta">{String(index + 1).padStart(2, '0')}</span>
            <div>
              <strong>{item.lead}</strong>
              <p>
                <RichText text={item.text} />
              </p>
            </div>
          </li>
        ))}
      </ol>
    )
  }

  if (block.type === 'compare') {
    return (
      <div className="article-compare">
        <article>
          <p className="meta">Before · {block.before.label}</p>
          <p>
            <RichText text={block.before.text} />
          </p>
        </article>
        <article className="is-after">
          <p className="meta">After · {block.after.label}</p>
          <p>
            <RichText text={block.after.text} />
          </p>
        </article>
      </div>
    )
  }

  if (block.type === 'code') {
    return <CodeBlock filename={block.filename} code={block.code} onCopied={onCopied} />
  }

  return null
}

export function MissingNote({ id }: { id: string }) {
  return (
    <div className="article-page">
      <header className="article-bar">
        <div className="article-bar-inner">
          <a className="article-back" href="#field-notes">
            ← Back to notes
          </a>
        </div>
      </header>
      <div className="article-shell article-shell-solo">
        <h1>Note not found</h1>
        <p className="article-p">There is no note named {id}.</p>
      </div>
    </div>
  )
}
