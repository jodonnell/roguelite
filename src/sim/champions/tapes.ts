import type { Box } from "@/src/sim/body"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"

type Place = Readonly<{ x: number; y: number }>
/** A line that hangs in the room, from one place to another. */
export type Tape = { from: Place; to: Place }

/** Half as thick as a tape is, also where it is drawn. */
export const TAPE_HALF = 9
/** What a cut does to who holds the other end, as a part of a blow. */
const WHIPS = 1.2

/** Whether a line runs through a box, or this near to it. */
export const crosses = ({ from, to }: Tape, box: Box, near = 0): boolean => {
  let first = 0
  let last = 1
  const sides = [
    [from.x, to.x - from.x, box.left - near, box.right + near],
    [from.y, to.y - from.y, box.top - near, box.bottom + near],
  ]
  for (const [start, way, least, most] of sides) {
    if (way === 0) {
      if (start < least || start > most) return false
      continue
    }
    const ends = [(least - start) / way, (most - start) / way]
    first = Math.max(first, Math.min(...ends))
    last = Math.min(last, Math.max(...ends))
  }
  return first <= last
}

/** Cuts the tapes in a box. They whip back at whoever has hung them up. */
export const cutTapes = (run: Run, box: Box) => {
  for (const foe of run.rooms[run.at].foes) {
    const { reign } = foe
    if (!reign?.tapes.length) continue
    const cut = reign.tapes.filter((tape) => crosses(tape, box))
    if (cut.length === 0) continue
    reign.tapes = reign.tapes.filter((tape) => !cut.includes(tape))
    reign.cuts += cut.length
    for (const { to } of cut) {
      const x = Math.max(box.left, Math.min(box.right, to.x))
      const y = (box.top + box.bottom) / 2
      run.events.push({ type: "feat", kind: foe.kind, what: "cut", x, y })
      const way = foe.x < x ? -1 : 1
      hurtFoe(run, foe, run.stats.damage * WHIPS, way, { isLight: true })
    }
  }
}
