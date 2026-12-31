import { links } from '../data/content'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="color-bar" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="footer-grid">
          <div>
            <p className="meta">On this page</p>
            <p>
              <a href="#work">Work</a>
              {' · '}
              <a href="#ai-workflow">AI tools</a>
              {' · '}
              <a href="#field-notes">Notes</a>
              {' · '}
              <a href="#about">About</a>
            </p>
          </div>
          <div>
            <p className="meta">Links</p>
            <p>
              <a href={links.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
              {' · '}
              <a href={links.x} target="_blank" rel="noreferrer">
                X
              </a>
              {' · '}
              <a href={links.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </p>
            <p>© 2026 Corentin Vanson</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
