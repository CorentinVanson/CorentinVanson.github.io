import { useState } from 'react'
import { links, stackItems } from '../data/content'
import { useInView } from '../hooks/useInView'
import { Mascot } from './Mascot'

export function About() {
  const [activeId, setActiveId] = useState<(typeof stackItems)[number]['id']>('react')
  const [copied, setCopied] = useState(false)
  const active = stackItems.find((item) => item.id === activeId) ?? stackItems[0]
  const { ref, inView } = useInView<HTMLDivElement>()

  async function copyHandle() {
    try {
      await navigator.clipboard.writeText('@CorentinVanson')
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className="shell">
        <div className="section-head">
          <h2 id="about-title">About</h2>
        </div>
        <div className={`about-grid${inView ? ' is-inview' : ''}`} ref={ref}>
          <div className="about-copy">
            <h3>Senior Front-End Developer at Decathlon France</h3>
            <dl className="about-meta">
              <div>
                <dt className="meta">Role</dt>
                <dd>Senior Front-End Developer</dd>
              </div>
              <div>
                <dt className="meta">Company</dt>
                <dd>Decathlon France</dd>
              </div>
              <div>
                <dt className="meta">City</dt>
                <dd>Lille, France</dd>
              </div>
              <div>
                <dt className="meta">Main tools</dt>
                <dd>React, TypeScript, Node.js</dd>
              </div>
            </dl>
            <div className="about-accent">
              <div className="about-shapes" aria-hidden="true">
                <span className="shape-square" />
                <span className="shape-quarter" />
                <span className="shape-circle" />
              </div>
              <div className="about-mascot">
                <Mascot pose="reviewer" lookAt="right" cardLabel="call" />
              </div>
            </div>
          </div>
          <div className="about-connect">
            <p className="meta">Skills</p>
            <div className="stack-matrix">
              {stackItems.map((item) => (
                <button
                  key={item.id}
                  className="stack-btn"
                  type="button"
                  aria-pressed={item.id === active.id}
                  onClick={() => setActiveId(item.id)}
                >
                  <strong>{item.name}</strong>
                </button>
              ))}
            </div>
            <p className="stack-detail" aria-live="polite">
              {active.detail}
            </p>
            <div className="connect-row">
              <a className="solid-btn" href={links.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
              <a className="ghost-btn" href={links.x} target="_blank" rel="noreferrer">
                X / Twitter
              </a>
              <a className="ghost-btn" href={links.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
              <button className="copy-btn" type="button" onClick={copyHandle}>
                {copied ? 'Copied @CorentinVanson' : 'Copy @CorentinVanson'}
              </button>
            </div>
            <p className="meta" aria-live="polite">
              {copied ? 'Username copied.' : 'Use these links to get in touch.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
