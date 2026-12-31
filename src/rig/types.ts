import type { MascotPose } from '../data/mascots'

export type LookAt = 'left' | 'right' | 'up' | 'down' | 'center' | 'cursor'

export type RigProps = {
  pose: MascotPose
  lookAt?: LookAt
  reacting?: boolean
  title?: string
  cardLabel?: string
}
