import { links, projects } from '../data/content'
import { useInView } from '../hooks/useInView'
import { Mascot } from './Mascot'
import { RichText } from './RichText'
import type { MascotPose } from '../data/mascots'

const workPoses: Record<string, MascotPose> = {
  RPGMultitool: 'muscle',
  'Héraults de Lambert': 'excited',
}

export function Work() {
  return (
    <section className="section" id="work" aria-labelledby="work-title">
      <div className="shell">
        <div className="section-head">
          <h2 id="work-title">Selected work</h2>
        </div>
        <div className="work-list">
          {projects.map((project) => (
            <WorkCard key={project.name} project={project} />
          ))}
        </div>
        <div className="more-work">
          <a className="solid-btn" href={links.github} target="_blank" rel="noreferrer">
            More projects on GitHub
          </a>
        </div>
      </div>
    </section>
  )
}

function WorkCard({ project }: { project: (typeof projects)[number] }) {
  const { ref, inView } = useInView<HTMLElement>()

  const pose = workPoses[project.name] ?? 'reviewer'

  return (
    <article className={`work-card${inView ? ' is-inview' : ''}`} ref={ref}>
      <div className="work-index">
        <div className="work-mascot">
          <Mascot pose={pose} lookAt="right" />
        </div>
      </div>
      <div className="work-body">
        <h3>{project.name}</h3>
        <p className="work-kicker">{project.kicker}</p>
        <div className="tags">
          {project.tags.map((tag) => (
            <span className="tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>
        <p>{project.summary}</p>
        <ul>
          {project.highlights.map((item) => (
            <li key={item}>
              <RichText text={item} />
            </li>
          ))}
        </ul>
        <div className="cta-row">
          <a className="solid-btn" href={project.live} target="_blank" rel="noreferrer">
            Open the live site
          </a>
          <a className="ghost-btn" href={project.github} target="_blank" rel="noreferrer">
            View the source
          </a>
        </div>
      </div>
    </article>
  )
}
