import { foeOf, hit, mightOf } from "@/src/sim/finds/harm"
import { middleOf, show } from "@/src/sim/tricks/around"
import { at, memoryOf, type Trick } from "./trick"

const COUNTS = [3, 5, 7]
const DAMAGE = [1.4, 1.4, 2.1]
/** From when a frame is seen until who is in it strikes, and until it is gone. */
export const STEPS_OUT = 26
export const FRAME_LASTS = 54
const ONE_BY_ONE = 9
const WITHIN = 1500

export const framesOf = memoryOf("wholeFamily", () => ({
  /** The room in which they have come last. */
  at: null as number | null,
  seen: null as number | null,
  frames: [] as {
    /** Which of the family it is, counted back from the last. */
    who: number
    /** The foe that it is meant for, by number, and where that was last. */
    foe: number
    x: number
    y: number
    side: number
    age: number
  }[],
}))

export const wholeFamily: Trick = {
  hurt(run, _, level) {
    const memory = framesOf(run)
    if (memory.seen === run.at && memory.at === run.at) return
    const { hero } = run
    const near = run.rooms[run.at].foes
      .filter((foe) => Math.hypot(foe.x - hero.x, foe.y - hero.y) < WITHIN)
      .sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))
    if (near.length === 0) return
    memory.at = run.at
    memory.seen = run.at
    show(run, "wholeFamily", "comes", middleOf(hero))
    for (let i = 0; i < at(level, COUNTS); i += 1) {
      const foe = near[i % near.length]
      const { x, y } = middleOf(foe)
      const side = i % 2 ? -1 : 1
      // They come one after the other.
      memory.frames.push({
        who: i,
        foe: foe.id,
        x,
        y,
        side,
        age: -i * ONE_BY_ONE,
      })
    }
  },
  step(run, level) {
    const memory = framesOf(run)
    if (memory.seen !== run.at) {
      Object.assign(memory, { seen: run.at, at: null, frames: [] })
    }
    for (const frame of memory.frames) {
      frame.age += 1
      // Whose foe has fallen goes for another.
      const foe = foeOf(run, frame.foe) ?? run.rooms[run.at].foes[0]
      if (foe && frame.age <= STEPS_OUT) {
        frame.foe = foe.id
        Object.assign(frame, middleOf(foe))
      }
      if (frame.age !== STEPS_OUT || !foe) continue
      show(run, "wholeFamily", "strikes", frame, foe.width)
      hit(run, foe, mightOf(run) * at(level, DAMAGE), foe.x - frame.side)
    }
    memory.frames = memory.frames.filter(({ age }) => age < FRAME_LASTS)
  },
}
