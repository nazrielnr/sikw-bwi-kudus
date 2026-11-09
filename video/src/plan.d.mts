import type { SCENES as S } from "../record/story.mjs"

export const FPS: number
export const XF: number
export const CARD: number
export const CONCEPT_LEAD: number
export const CONCEPT_TAIL: number
export const LEAD: number
export const INTRO_VOICE_AT: number
export const OUTRO_VOICE_AT: number
export const OUTRO_STACK: number

export type PlanVoice = { name: string; text: string; at: number; dur: number }
export type PlanScene = {
  id: string
  title: string
  role: string | null
  index: number
  clip: any
  from: number
  frames: number
  clip0: number
  concept: { kind: string; voiceName: string }
  steps: { title: string; t: number }[]
}
export type PlanMode = { at: number; mode: "intro" | "card" | "concept" | "tutorial" | "outro"; scene?: number }
export type Plan = { introFrames: number; scenes: PlanScene[]; outroFrom: number; outroFrames: number; total: number; voices: PlanVoice[]; modes: PlanMode[] }

export function buildPlan(SCENES: typeof S, INTRO: string, OUTRO: string, read: (path: string) => Promise<any>): Promise<Plan>
export function buildSfx(p: Plan): { at: number; src: string; vol: number }[]
export function musicVolAt(p: Plan, T: number): number
