import { useState } from 'react'
import { workflowPillars } from '../data/content'
import { mascotPoses, type MascotPose } from '../data/mascots'
import type { LookAt } from '../rig/types'
import { AiFlow } from './AiFlow'
import { Mascot } from './Mascot'

const pillarPoses: Record<(typeof workflowPillars)[number]['id'], MascotPose> = {
  context: 'deadpan',
  skills: 'muscle',
}

const pillarLook: Record<(typeof workflowPillars)[number]['id'], LookAt> = {
  context: 'left',
  skills: 'down',
}

export function AiLab() {
  const [activeId, setActiveId] = useState<(typeof workflowPillars)[number]['id']>('context')
  const active = workflowPillars.find((pillar) => pillar.id === activeId) ?? workflowPillars[0]
  const pose = pillarPoses[active.id]
  const mascot = mascotPoses[pose]

  return (
    <section className="section" id="ai-workflow" aria-labelledby="ai-title">
      <div className="shell">
        <div className="section-head">
          <h2 id="ai-title">Working with AI</h2>
        </div>
        <AiFlow />
        <div className="lab-grid">
          <div className="pillar-list" role="tablist" aria-label="Ways of working with AI">
            {workflowPillars.map((pillar) => (
              <button
                key={pillar.id}
                className="pillar-btn"
                type="button"
                role="tab"
                id={`tab-${pillar.id}`}
                aria-selected={pillar.id === active.id}
                aria-controls="lab-panel"
                onClick={() => setActiveId(pillar.id)}
              >
                {pillar.file ? <span className="meta">{pillar.file}</span> : null}
                <strong>{pillar.title}</strong>
              </button>
            ))}
          </div>
          <div
            className="lab-main"
            role="tabpanel"
            id="lab-panel"
            aria-labelledby={`tab-${active.id}`}
          >
            {active.file ? <p className="meta">{active.file}</p> : null}
            <h3>{active.title}</h3>
            <p>{active.summary}</p>
            {active.preview ? (
              <pre className="code-preview">
                <code>{active.preview}</code>
              </pre>
            ) : null}
          </div>
          <aside className={`lab-mascot${mascot.character === 'bird' ? ' is-bird' : ''}`}>
            <Mascot pose={pose} lookAt={pillarLook[active.id]} />
          </aside>
        </div>
      </div>
    </section>
  )
}
