import type { MascotPose } from '../data/mascots'
import { mascotAnchors } from '../data/anchors'

export type ArmTargets = {
  leftElbow: { x: number; y: number }
  leftHand: { x: number; y: number }
  rightElbow: { x: number; y: number }
  rightHand: { x: number; y: number }
}

function shoulder(pose: MascotPose, side: 'left' | 'right') {
  const anchor = mascotAnchors[pose]
  const point = side === 'left' ? anchor.leftShoulder : anchor.rightShoulder
  return { x: point[0] * 600, y: point[1] * 600 }
}

export function poseArmTargets(pose: MascotPose, time: number, reacting: boolean): ArmTargets {
  const left = shoulder(pose, 'left')
  const right = shoulder(pose, 'right')
  const drift = Math.sin(time * 1.35) * 3.4
  const cheer = reacting ? 12 : 0

  if (pose === 'deadpan') {
    return {
      leftElbow: { x: left.x - 34, y: left.y + 18 + drift },
      leftHand: { x: left.x - 78, y: left.y + 10 + drift * 1.3 },
      rightElbow: { x: right.x + 18, y: right.y - 36 + drift * 0.35 },
      rightHand: { x: right.x + 34, y: right.y - 86 + Math.sin(time * 1.05) * 2.2 },
    }
  }

  if (pose === 'skeptical') {
    const tap = Math.sin(time * 2.4) * 2.6
    return {
      leftElbow: { x: left.x - 46, y: left.y + 34 },
      leftHand: { x: left.x + 44, y: left.y + 52 + drift * 0.25 },
      rightElbow: { x: right.x + 28, y: right.y + 108 },
      rightHand: { x: 268, y: 312 + tap },
    }
  }

  if (pose === 'panicked') {
    const flutter = Math.sin(time * 15) * 11
    const flutterB = Math.cos(time * 13.2) * 10
    return {
      leftElbow: { x: left.x - 36, y: left.y - 58 + flutter },
      leftHand: { x: left.x - 62, y: left.y - 142 + flutterB - cheer },
      rightElbow: { x: right.x + 34, y: right.y - 56 - flutter },
      rightHand: { x: right.x + 64, y: right.y - 146 - flutterB - cheer },
    }
  }

  if (pose === 'celebrate' || pose === 'excited') {
    const leftWave = Math.sin(time * 7.4) * 18
    const rightWave = Math.sin(time * 7.4 + Math.PI) * 18
    const reach = pose === 'excited' ? 268 : 214
    return {
      leftElbow: { x: left.x - 28, y: left.y - 96 },
      leftHand: { x: left.x - 16 + leftWave, y: left.y - reach - cheer },
      rightElbow: { x: right.x + 28, y: right.y - 96 },
      rightHand: { x: right.x + 16 + rightWave, y: right.y - reach - cheer },
    }
  }

  if (pose === 'reviewer') {
    const point = Math.sin(time * 1.7) * 5
    return {
      leftElbow: { x: left.x - 38, y: left.y - 10 + point },
      leftHand: { x: left.x - 92, y: left.y - 22 + point },
      rightElbow: { x: right.x + 28, y: right.y - 48 },
      rightHand: { x: right.x + 52, y: right.y - 108 },
    }
  }

  if (pose === 'shrug') {
    const buoy = Math.sin(time * 1.9) * 4.5
    return {
      leftElbow: { x: left.x - 46, y: left.y + 10 + buoy },
      leftHand: { x: left.x - 92, y: left.y - 38 + buoy },
      rightElbow: { x: right.x + 46, y: right.y + 10 - buoy },
      rightHand: { x: right.x + 92, y: right.y - 38 - buoy },
    }
  }

  const flex = Math.sin(time * 3.6) * 6
  return {
    leftElbow: { x: left.x - 62, y: left.y + 4 - flex },
    leftHand: { x: left.x - 6, y: left.y - 74 - flex - cheer },
    rightElbow: { x: right.x + 62, y: right.y + 4 + flex },
    rightHand: { x: right.x + 6, y: right.y - 74 + flex - cheer },
  }
}

export function shoulderPoint(pose: MascotPose, side: 'left' | 'right') {
  return shoulder(pose, side)
}

/** Start the stroke inside the vinyl silhouette so the round cap stays buried in the body. */
export function armRoot(pose: MascotPose, side: 'left' | 'right') {
  const point = shoulder(pose, side)
  const inward = side === 'left' ? 22 : -22
  return { x: point.x + inward, y: point.y + 3 }
}
