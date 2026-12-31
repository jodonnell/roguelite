import type { Box } from "@/src/sim/body"
import { hitIn } from "@/src/sim/hits"
import type { Run } from "@/src/sim/state"
import { awayFrom } from "@/src/sim/strike"
import { cutShots } from "@/src/sim/stepShots"
import { tellCraft, type Way } from "./way"

/*
 * The quill writes a line through the air wherever the hero goes while the attack is
 * held. As it is let go, the line is cut from end to end, and all that is on it is hit,
 * and all that it has closed in. The longer it is, the harder. Ink runs out: then the
 * line dries where it began.
 */

type Place = Readonly<{ x: number; y: number }>
/** What was written, in the moment in which it comes true. */
type Written = { line: readonly Place[]; age: number }
export type QuillCraft = {
  of: "quill"
  line: Place[]
  /** The key is still held after a blow. */
  isWriting: boolean
  written: Written | null
}

/** How much ink there is, in pixels, and how far apart the places are on a line. */
export const MOST_INK = 1150
const APART = 26
/** From this length on it is more than a blot. */
const LEAST = 90
/** The nib is this high over the feet. */
export const NIB_AT = 40
/** What it takes at least, as a part of the damage, and what each pixel adds. */
const DAMAGE = 0.7
const BY_LENGTH = 1 / 300
/** How wide a line is, to each side. */
const HALF = 26
export const WRITTEN_STEPS = 14
const FREEZE = 6

const away = (a: Place, b: Place) => Math.hypot(a.x - b.x, a.y - b.y)
const lengthOf = (line: readonly Place[]) =>
  line.slice(1).reduce((sum, at, i) => sum + away(at, line[i]), 0)

const around = ({ x, y }: Place, half: number): Box => ({
  left: x - half,
  right: x + half,
  top: y - half,
  bottom: y + half,
})

/** Whether a place is inside of a line, once its ends are joined. */
const isWithin = ({ x, y }: Place, line: readonly Place[]) => {
  let isInside = false
  line.forEach((a, i) => {
    const b = line[(i + 1) % line.length]
    const isBetween = a.y > y !== b.y > y
    if (isBetween && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) {
      isInside = !isInside
    }
  })
  return isInside
}

const write = (state: QuillCraft, { hero }: Run) => {
  const at = { x: hero.x, y: hero.y - NIB_AT }
  const last = state.line.at(-1)
  if (last && away(last, at) < APART) return
  state.line.push(at)
  while (lengthOf(state.line) > MOST_INK) state.line.shift()
}

/** All that was written comes true. */
const finish = (state: QuillCraft, run: Run) => {
  const { line } = state
  state.line = []
  state.isWriting = false
  const length = lengthOf(line)
  if (length < LEAST) return
  state.written = { line, age: 0 }
  const { hero, stats } = run
  const damage = stats.damage * (DAMAGE + length * BY_LENGTH)
  const force = Math.min(1, length / MOST_INK)
  tellCraft(run, "quill", "true", line[line.length >> 1], { force })
  const struck: number[] = []
  const strike = (box: Box) =>
    hitIn(run, box, () => damage, {
      kind: "throw",
      struck,
      wayTo: awayFrom(hero),
    })
  let hasHit = false
  for (const place of line) {
    const box = around(place, HALF)
    cutShots(run, box)
    hasHit = strike(box) || hasHit
  }
  for (const { x, y, height } of run.rooms[run.at].foes) {
    const middle = { x, y: y - height / 2 }
    const isIn = isWithin(middle, line) || isWithin({ x, y: y - height }, line)
    if (isIn) hasHit = strike(around(middle, 2)) || hasHit
  }
  if (hasHit) run.freeze = Math.max(run.freeze, FREEZE)
}

export const quill: Way<QuillCraft> = {
  create: () => ({ of: "quill", line: [], isWriting: false, written: null }),
  step(state, run) {
    const { hero } = run
    if (state.written) {
      state.written.age += 1
      if (state.written.age > WRITTEN_STEPS) state.written = null
    }
    const { attack } = hero.held
    if (state.isWriting && !attack) {
      finish(state, run)
      return
    }
    // The hand that has struck goes on writing, if the key is still down.
    if (hero.move === "swing" || hero.move === "plunge") {
      state.isWriting = attack
      return
    }
    if (hero.move === "hurt") state.isWriting = false
    if (state.isWriting) write(state, run)
  },
  hurt(state, run) {
    if (state.line.length > 0) {
      tellCraft(run, "quill", "smudge", state.line.at(-1) ?? run.hero)
    }
    state.line = []
    state.isWriting = false
  },
  enteredRoom(state) {
    state.line = []
    state.isWriting = false
    state.written = null
  },
}
