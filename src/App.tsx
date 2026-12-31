import { useEffect, useRef, useState } from 'react'
import { About } from './components/About'
import { AiLab } from './components/AiLab'
import { FieldNotes } from './components/FieldNotes'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Masthead } from './components/Masthead'
import { MissingNote, NoteArticle } from './components/NoteArticle'
import { Work } from './components/Work'
import { notes } from './data/content'
import { parseHash, type Route } from './routing'
import { preloadPoseImages } from './rig/poseImages'

const noteIds = notes.map((note) => note.id)

function readRoute(): Route {
  return parseHash(window.location.hash, noteIds)
}

export default function App() {
  const [route, setRoute] = useState<Route>(readRoute)
  const previousView = useRef(route.view)

  useEffect(() => {
    const onHashChange = () => setRoute(readRoute())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    preloadPoseImages()
  }, [])

  useEffect(() => {
    const fromArticle = previousView.current !== 'home'
    previousView.current = route.view

    if (route.view !== 'home') {
      window.scrollTo(0, 0)
      return
    }

    if (!route.section) return

    const frame = window.requestAnimationFrame(() => {
      document.getElementById(route.section ?? '')?.scrollIntoView({
        behavior: fromArticle ? 'instant' : 'smooth',
      })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [route])

  if (route.view === 'note') {
    const note = notes.find((item) => item.id === route.id)
    if (!note) return <MissingNote id={route.id} />
    return <NoteArticle key={note.id} note={note} />
  }

  if (route.view === 'missing-note') {
    return <MissingNote id={route.id} />
  }

  return (
    <>
      <a className="skip-link" href="#work">
        Skip to selected work
      </a>
      <Masthead />
      <main>
        <Hero />
        <Work />
        <AiLab />
        <FieldNotes />
        <About />
      </main>
      <Footer />
    </>
  )
}
