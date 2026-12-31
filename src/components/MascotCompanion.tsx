import { useEffect, useState } from 'react'
import { companionBeat, mascotPoses, type ReadZone } from '../data/mascots'
import type { SeriesId } from '../data/content'
import type { LookAt } from '../rig/types'
import { Mascot } from './Mascot'

type MascotCompanionProps = {
  series: SeriesId
  zone: ReadZone
  variant: 'margin' | 'dock'
  lookAt?: LookAt
}

export function MascotCompanion({ series, zone, variant, lookAt = 'left' }: MascotCompanionProps) {
  const beat = companionBeat(series, zone)
  const pose = mascotPoses[beat.pose]
  const gaze: LookAt = zone === 'copied' || zone === 'close' ? 'center' : lookAt
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 1119px)').matches)

  useEffect(() => {
    const media = window.matchMedia('(max-width: 1119px)')
    const sync = () => setNarrow(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  if ((variant === 'dock' && !narrow) || (variant === 'margin' && narrow)) return null

  return (
    <aside className={`mascot-companion is-${variant} is-${pose.character}`}>
      <Mascot
        pose={beat.pose}
        lookAt={gaze}
        reacting={zone === 'copied'}
        label={pose.alt}
      />
    </aside>
  )
}
