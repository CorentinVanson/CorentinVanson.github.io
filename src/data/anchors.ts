import type { MascotPose } from './mascots'

export type MascotAnchor = {
  leftShoulder: [number, number]
  rightShoulder: [number, number]
  leftEye: [number, number]
  rightEye: [number, number]
  bodyCenter: [number, number]
  feetY: number
}

export const mascotAnchors: Record<MascotPose, MascotAnchor> = {
  deadpan: {
    leftShoulder: [0.1997, 0.5761],
    rightShoulder: [0.8013, 0.5632],
    leftEye: [0.3402, 0.3962],
    rightEye: [0.5738, 0.4045],
    bodyCenter: [0.5, 0.4958],
    feetY: 0.88,
  },
  celebrate: {
    leftShoulder: [0.1999, 0.4851],
    rightShoulder: [0.7948, 0.4851],
    leftEye: [0.3502, 0.3625],
    rightEye: [0.5713, 0.3995],
    bodyCenter: [0.5, 0.4732],
    feetY: 0.88,
  },
  skeptical: {
    leftShoulder: [0.1901, 0.6775],
    rightShoulder: [0.8056, 0.5873],
    leftEye: [0.3552, 0.3965],
    rightEye: [0.583, 0.4067],
    bodyCenter: [0.5, 0.494],
    feetY: 0.88,
  },
  panicked: {
    leftShoulder: [0.2062, 0.5282],
    rightShoulder: [0.7959, 0.5443],
    leftEye: [0.3517, 0.3933],
    rightEye: [0.5783, 0.3967],
    bodyCenter: [0.5, 0.4934],
    feetY: 0.88,
  },
  reviewer: {
    leftShoulder: [0.209, 0.6182],
    rightShoulder: [0.8009, 0.605],
    leftEye: [0.3658, 0.3937],
    rightEye: [0.6323, 0.3938],
    bodyCenter: [0.5, 0.4569],
    feetY: 0.88,
  },
  shrug: {
    leftShoulder: [0.2124, 0.6132],
    rightShoulder: [0.7904, 0.6132],
    leftEye: [0.3822, 0.3947],
    rightEye: [0.6182, 0.3947],
    bodyCenter: [0.5, 0.455],
    feetY: 0.88,
  },
  excited: {
    leftShoulder: [0.2091, 0.5503],
    rightShoulder: [0.7987, 0.5503],
    leftEye: [0.3805, 0.3993],
    rightEye: [0.6198, 0.3992],
    bodyCenter: [0.5, 0.455],
    feetY: 0.88,
  },
  muscle: {
    leftShoulder: [0.2091, 0.601],
    rightShoulder: [0.7937, 0.601],
    leftEye: [0.3732, 0.4165],
    rightEye: [0.6297, 0.4168],
    bodyCenter: [0.5, 0.4538],
    feetY: 0.88,
  },
}

export const cutoutSrc: Record<MascotPose, string> = {
  deadpan: '/images/cutouts/cat-deadpan.webp',
  celebrate: '/images/cutouts/cat-celebrate.webp',
  skeptical: '/images/cutouts/cat-skeptical.webp',
  panicked: '/images/cutouts/cat-panicked.webp',
  reviewer: '/images/cutouts/bird-reviewer.webp',
  shrug: '/images/cutouts/bird-shrug.webp',
  muscle: '/images/cutouts/bird-muscle.webp',
  excited: '/images/cutouts/bird-excited.webp',
}

export const openEyePoses: MascotPose[] = ['panicked', 'shrug', 'excited']
