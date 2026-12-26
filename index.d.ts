import type {ReactElement} from 'react'
export type Shape = 'round'|'square'|'cloud'|'triangle'|'bean'|'diamond'|'drop'|'oval'
export type Emotion = 'calm'|'happy'|'sad'|'angry'|'surprised'|'sleepy'
export const shapes: readonly Shape[]
export const emotions: readonly Capitalize<Emotion>[]
export interface BlobProps {
  shape?: Shape
  emotion?: Emotion | Capitalize<Emotion>
  color?: string
  seed?: string | number
  size?: number | string
  followCursor?: boolean
  paused?: boolean
  eyesOnly?: boolean
  className?: string
}
export function Blob(props: BlobProps): ReactElement
