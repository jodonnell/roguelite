import type { Box } from "./body"
import type { Foe } from "./foes/foe"
import { stepPairs } from "./pairs/stepPairs"
import type { Run } from "./state"
import { harmsOf, kindOf, stepFoes } from "./stepFoes"
import { stepShots } from "./stepShots"

/** Something will be here. Each belongs to a foe, or to one of its shots. */
export type Omen = Readonly<{
  x: number
  y: number
  width: number
  height: number
  /** 0 is the foe itself, its shots count from 1, and its claws down from -1. */
  of: number
}>

/** So far ahead it looks. A wind-up takes most of that. */
const FORESEEN_STEPS = 110

const placeOf = ({ left, right, top, bottom }: Box) => ({
  x: (left + right) / 2,
  y: bottom,
  width: right - left,
  height: bottom - top,
})

/** A foe that can go on by itself, and leaves this one as it is. */
const copyOf = (foe: Foe): Foe => ({
  ...foe,
  lag: null,
  mind: foe.mind && { ...foe.mind },
  reign: foe.reign && { ...foe.reign },
  bond: foe.bond && { ...foe.bond },
})

/**
 * Where a foe that winds up is going to strike, if the hero stays where it is.
 * It is only for the picture: the game goes on in a copy, and what is here
 * doesn't change.
 */
export const foresee = (run: Run, foe: Foe): Omen[] => {
  if (foe.mood !== "windup" && foe.mood !== "strike") return []
  const room = run.rooms[run.at]
  const ghost = copyOf(foe)
  // One of a pair does what it does together with the other, each in its turn.
  const { isBoss } = kindOf(foe.kind)
  const foes = room.foes
    .filter((other) => isBoss || other === foe || other.id === foe.bond?.mate)
    .map((other) => (other === foe ? ghost : copyOf(other)))
  const rooms = [...run.rooms]
  rooms[run.at] = {
    ...room,
    // Some foes change the floor.
    grid: room.grid.map((cells) => [...cells]),
    foes,
    props: [],
    loot: [],
    fallen: [],
    pieces: room.pieces.map((piece) => ({ ...piece })),
  }
  const dream: Run = {
    ...run,
    rooms,
    // Nothing stops it there: neither flour, nor the hero that it would hit.
    hero: { ...run.hero, knack: null, safeSteps: Infinity },
    shots: [],
    // Nor do any others find each other there.
    pairRest: Infinity,
    events: [],
    // Nor does anything of the family's.
    levels: {},
  }
  const omens: Omen[] = []
  const thrown: object[] = []
  // Slower foes take longer.
  for (let i = 0; i < FORESEEN_STEPS / run.help.pace; i += 1) {
    dream.step += 1
    stepPairs(dream)
    stepFoes(dream)
    stepShots(dream)
    const { mood, x, y, width, height } = ghost
    if (mood === "strike") {
      omens.push({ x, y, width, height, of: 0 })
      const [, ...claws] = harmsOf(ghost)
      omens.push(...claws.map((box, i) => ({ ...placeOf(box), of: -1 - i })))
    }
    if (mood !== "windup" && mood !== "strike" && thrown.length === 0) break
    for (const shot of dream.shots) {
      if (!thrown.includes(shot)) thrown.push(shot)
      const of = thrown.indexOf(shot) + 1
      const { width: wide, height: high } = shot
      omens.push({ x: shot.x, y: shot.y, width: wide, height: high, of })
    }
  }
  return omens
}
