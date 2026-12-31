import type { SeriesId } from './content'

export type MascotPose =
  | 'deadpan'
  | 'reviewer'
  | 'skeptical'
  | 'panicked'
  | 'shrug'
  | 'muscle'
  | 'excited'
  | 'celebrate'

export type MascotMood =
  | 'calm'
  | 'skeptical'
  | 'panicked'
  | 'shrug'
  | 'muscle'
  | 'joy'

export type ReadZone = 'intro' | 'aside' | 'compare' | 'rules' | 'code' | 'close' | 'copied'

export const mascotPoses: Record<
  MascotPose,
  {
    alt: string
    character: 'cat' | 'bird'
    mood: MascotMood
  }
> = {
  deadpan: {
    alt: 'Cat character holding a coffee cup',
    character: 'cat',
    mood: 'calm',
  },
  celebrate: {
    alt: 'Cat character with both arms raised',
    character: 'cat',
    mood: 'joy',
  },
  skeptical: {
    alt: 'Cat character with a question mark',
    character: 'cat',
    mood: 'skeptical',
  },
  panicked: {
    alt: 'Cat character with both paws raised',
    character: 'cat',
    mood: 'panicked',
  },
  reviewer: {
    alt: 'Bird character holding a card',
    character: 'bird',
    mood: 'calm',
  },
  shrug: {
    alt: 'Bird character shrugging',
    character: 'bird',
    mood: 'shrug',
  },
  excited: {
    alt: 'Bird character holding a light bulb',
    character: 'bird',
    mood: 'joy',
  },
  muscle: {
    alt: 'Bird character flexing both arms',
    character: 'bird',
    mood: 'muscle',
  },
}

export const catPoses: MascotPose[] = ['deadpan', 'skeptical', 'panicked', 'celebrate']
export const birdPoses: MascotPose[] = ['reviewer', 'shrug', 'muscle', 'excited']
export const allPoses: MascotPose[] = [...catPoses, ...birdPoses]

export function companionBeat(series: SeriesId, zone: ReadZone): { pose: MascotPose } {
  if (zone === 'copied') {
    return { pose: series === 'ai' ? 'celebrate' : 'excited' }
  }

  if (zone === 'intro') {
    if (series === 'react' || series === 'build') return { pose: 'reviewer' }
    return { pose: 'deadpan' }
  }

  if (zone === 'aside') {
    return { pose: series === 'ai' ? 'skeptical' : 'shrug' }
  }

  if (zone === 'compare') {
    return { pose: series === 'react' ? 'skeptical' : 'panicked' }
  }

  if (zone === 'rules') {
    return { pose: series === 'ai' ? 'reviewer' : 'muscle' }
  }

  if (zone === 'code') {
    return { pose: 'skeptical' }
  }

  if (series === 'react') return { pose: 'excited' }
  return { pose: 'celebrate' }
}
