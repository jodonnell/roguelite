import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"

/** Far enough for most foes to see a hero that stands still. */
const FAR = 400
/** Some do nothing to one that only stands there. */
const PROVOKED: Partial<
  Record<FoeName, { away?: number; isLoud?: boolean; isJumpy?: boolean }>
> = {
  // It strikes at who is on its mat.
  crumbailiff: { away: 200 },
  // It wakes up from noise.
  fortywink: { isLoud: true },
  // It springs at who jumps.
  hatboa: { away: 250, isJumpy: true },
  // It wakes only for who comes near its arc.
  moonbob: { away: 300 },
  // It jumps when the hero does.
  yolkel: { isJumpy: true },
}
/** Slowed foes miss some steps, and so do not hear all: no even number, that hits none. */
const SWING_EVERY = 41

/** How far from a hero a foe has to be, to do something to it. */
export const awayFor = (name: FoeName) => PROVOKED[name]?.away ?? FAR

/** What a hero does in a step to be attacked by a foe: nothing, for most. */
export const provoke = ({ kind, mood }: Foe, step: number) => ({
  attack:
    !!PROVOKED[kind]?.isLoud && mood === "idle" && step % SWING_EVERY === 0,
  jump: !!PROVOKED[kind]?.isJumpy && mood === "idle" && step % SWING_EVERY < 9,
})
