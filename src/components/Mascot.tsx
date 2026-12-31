import { useEffect, useState } from 'react'
import { mascotPoses, type MascotPose } from '../data/mascots'
import type { LookAt } from '../rig/types'
import { LivingMascot } from './rig/LivingMascot'

type MascotProps = {
  pose: MascotPose
  lookAt?: LookAt
  className?: string
  label?: string
  interactive?: boolean
  reacting?: boolean
  onActivate?: () => void
  cardLabel?: string
}

export function Mascot({
  pose,
  lookAt = 'center',
  className,
  label,
  interactive = true,
  reacting: reactingProp = false,
  onActivate,
  cardLabel,
}: MascotProps) {
  const [reacting, setReacting] = useState(false)
  const active = reacting || reactingProp
  const meta = mascotPoses[pose]

  useEffect(() => {
    if (!reacting) return
    const timer = window.setTimeout(() => setReacting(false), 900)
    return () => window.clearTimeout(timer)
  }, [reacting])

  const art = <LivingMascot pose={pose} lookAt={lookAt} reacting={active} title={meta.alt} cardLabel={cardLabel} />
  const classes = ['mascot', `is-${meta.character}`, className ?? ''].filter(Boolean).join(' ')

  if (!interactive) {
    return <span className={classes}>{art}</span>
  }

  return (
    <button
      type="button"
      className={classes}
      aria-label={label ?? `${meta.alt}. Click for a reaction.`}
      onClick={() => {
        setReacting(true)
        onActivate?.()
      }}
    >
      {art}
    </button>
  )
}
