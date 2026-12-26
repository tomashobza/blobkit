import type {ReactElement} from 'react'
export type Shape = 'round'|'square'|'cloud'|'triangle'|'bean'|'diamond'|'drop'|'oval'
export type Emotion = 'calm'|'happy'|'sad'|'angry'|'surprised'|'sleepy'|'wink'|'skeptical'|'confused'
export const shapes: readonly Shape[]
export const emotions: readonly Capitalize<Emotion>[]
export type Personality = "balanced"|"shy"|"energetic"|"sleepy"|"curious"
export type AgentState = "idle"|"listening"|"thinking"|"speaking"|"celebrating"
export const personalities: readonly Personality[]
export const agentStates: readonly AgentState[]
export interface BlobProps {
  personality?: Personality
  state?: AgentState
  shape?: Shape
  emotion?: Emotion | Capitalize<Emotion>
  color?: string
  seed?: string | number
  size?: number | string
  followCursor?: boolean
  autonomous?: boolean
  draggable?: boolean
  paused?: boolean
  eyesOnly?: boolean
  className?: string
}
export function Blob(props: BlobProps): ReactElement
