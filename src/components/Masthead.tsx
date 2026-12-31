import { useState } from 'react'
import { links, navItems } from '../data/content'
import { GitHubIcon, LinkedInIcon, XIcon } from './Icons'

export function Masthead() {
  const [open, setOpen] = useState(false)

  return (
    <header className="masthead">
      <div className="shell masthead-inner">
        <a className="brand" href="#top">
          <strong>CORENTIN VANSON</strong>
        </a>
        <nav className="nav-links" aria-label="Main">
          {navItems.map((item) => (
            <a key={item.id} href={`#${item.id}`}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="nav-end">
          <a className="icon-link" href={links.github} target="_blank" rel="noreferrer" aria-label="GitHub">
            <GitHubIcon title="GitHub" />
          </a>
          <a className="icon-link" href={links.x} target="_blank" rel="noreferrer" aria-label="X / Twitter">
            <XIcon title="X" />
          </a>
          <a className="icon-link" href={links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
            <LinkedInIcon title="LinkedIn" />
          </a>
          <button
            className="menu-btn"
            type="button"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>
      <div id="mobile-nav" className={`mobile-panel${open ? ' is-open' : ''}`}>
        <div className="shell">
          {navItems.map((item) => (
            <a key={item.id} href={`#${item.id}`} onClick={() => setOpen(false)}>
              <span>{item.label}</span>
              <span aria-hidden="true">→</span>
            </a>
          ))}
          <a href={links.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href={links.x} target="_blank" rel="noreferrer">
            X / Twitter
          </a>
          <a href={links.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </div>
      </div>
    </header>
  )
}
