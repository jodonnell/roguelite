import type { Run } from "@/src/sim/state"
import { isWon } from "@/src/sim/room"
import type { Pen, Watcher } from "./story"
import { secondsIn, times } from "./words"

/* Which rooms the hero was in, and for how long. */

/** Going back through so many rooms in a row looks as if somebody is lost. */
const MANY_AGAIN = 4
const LONG_STAY = secondsIn(100)

export const watchRooms = (pen: Pen): Watcher => {
  let run: Run | null = null
  let at = -1
  let again = 0

  const comeIn = (now: Run, step: number) => {
    const { hero, stats, castle, gold, part } = now
    const { template } = castle.rooms[now.at]
    const room = now.rooms[now.at]
    const before = pen.story.visits.filter(
      (one) => one.part === part && one.room === now.at,
    ).length
    pen.story.visits.push({
      room: now.at,
      template,
      part,
      before,
      from: step,
      to: step,
      healthIn: hero.health,
      healthOut: hero.health,
      healthMost: stats.health,
      goldIn: gold,
      goldOut: gold,
      foes: room.foes.map(({ kind, reign }) =>
        reign ? `${kind} (champion)` : kind,
      ),
      felled: [],
      isWon: isWon(room),
      swings: 0,
      misses: 0,
      hits: 0,
      clangs: 0,
      dashes: 0,
      dodged: 0,
      hurts: 0,
      lost: 0,
      useless: new Map(),
      lines: [],
    })
    again = before > 0 ? again + 1 : 0
    if (again === MANY_AGAIN) {
      const text = `Went back through ${times(again, "room")} that it had seen already`
      pen.mark(step, "went back", 3.5, text)
    }
  }
  const leave = (step: number) => {
    const visit = pen.story.visits.at(-1)
    if (!visit) return
    visit.to = step
    if (
      step - visit.from > LONG_STAY &&
      visit.hurts === 0 &&
      !visit.felled.length
    ) {
      pen.mark(visit.from, "long stay", 3, "Stayed for long, and fought nobody")
    }
  }
  const look = (now: Run, step: number) => {
    // The same run goes on in another room, or another run in the next part.
    if (now === run && now.at === at) return
    if (run) leave(step)
    run = now
    at = now.at
    comeIn(now, step)
  }

  return {
    before: ({ run: now, step }) => look(now, step),
    after(now, step) {
      look(now, step)
      const visit = pen.visit()
      visit.healthOut = now.hero.health
      visit.goldOut = now.gold
      visit.healthMost = now.stats.health
    },
    end: (_, step) => leave(step),
  }
}
