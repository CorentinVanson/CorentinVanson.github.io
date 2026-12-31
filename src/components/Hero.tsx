import { useState } from 'react'
import { links } from '../data/content'
import { allPoses, birdPoses, catPoses, mascotPoses, type MascotPose } from '../data/mascots'
import { Mascot } from './Mascot'

const moodLabels: Record<MascotPose, string> = {
  deadpan: 'Calm',
  celebrate: 'Happy',
  skeptical: 'Thinking',
  panicked: 'Surprised',
  reviewer: 'Holding card',
  shrug: 'Shrug',
  excited: 'Excited',
  muscle: 'Strong',
}

export function Hero() {
  const [pose, setPose] = useState<MascotPose>('deadpan')
  const current = mascotPoses[pose]
  const isBird = current.character === 'bird'
  const moods = isBird ? birdPoses : catPoses

  function cyclePose() {
    const index = allPoses.indexOf(pose)
    setPose(allPoses[(index + 1) % allPoses.length])
  }

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="shell">
        <div className="hero-meta meta">
          <span>Front-end developer at Decathlon</span>
          <span>Lille, France</span>
        </div>
        <div className="hero-grid">
          <div className="hero-intro">
            <h1 id="hero-title">
              Corentin
              <br />
              Vanson
            </h1>
            <p className="subhead">
              Senior Front-End Developer. React, TypeScript, Node.js, and AI tools.
            </p>
          </div>
          <div className="hero-visual">
            <figure className="portrait-frame">
              <img
                src="/images/avatar-v3-c-cobalt-pop.webp"
                alt="Portrait of Corentin Vanson"
                width={900}
                height={900}
              />
            </figure>
            <figure className="mascot-card">
              <Mascot
                pose={pose}
                lookAt="cursor"
                label={`${current.alt}. Click to change pose.`}
                onActivate={cyclePose}
              />
            </figure>
            <div className="mascot-toggle" role="group" aria-label="Choose a character">
              <button type="button" aria-pressed={!isBird} onClick={() => setPose('deadpan')}>
                Cat
              </button>
              <button type="button" aria-pressed={isBird} onClick={() => setPose('reviewer')}>
                Bird
              </button>
            </div>
            <div className="mascot-moods" role="group" aria-label="Choose a pose">
              {moods.map((mood) => (
                <button
                  key={mood}
                  type="button"
                  aria-pressed={pose === mood}
                  onClick={() => setPose(mood)}
                >
                  {moodLabels[mood]}
                </button>
              ))}
            </div>
            <p className="mascot-caption meta">Click the character to change its pose.</p>
          </div>
          <div className="hero-bottom">
            <div className="bauhaus" aria-hidden="true">
              <span className="sq" />
              <span className="arc" />
              <span className="dot" />
            </div>
            <div>
              <div className="stack-mini">
                <div>
                  <span>React</span>
                </div>
                <div>
                  <span>TypeScript</span>
                </div>
                <div>
                  <span>Node.js</span>
                </div>
              </div>
              <div className="cta-row">
                <a className="solid-btn" href="#work">
                  View selected work
                </a>
                <a className="ghost-btn" href={links.github} target="_blank" rel="noreferrer">
                  GitHub
                </a>
                <a className="ghost-btn" href={links.x} target="_blank" rel="noreferrer">
                  X / Twitter
                </a>
                <a className="ghost-btn" href={links.linkedin} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
