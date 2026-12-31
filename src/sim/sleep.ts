import { type Foe, setMood } from "./foes/foe"
import { rooms } from "./rooms"
import type { Run } from "./state"

/*
 * Foes that sleep, so that somebody who is new sees them before they do anything. They
 * don't act, and their touch does no harm: see `stepFoes.ts` and `hurt.ts`.
 */

/** Whoever sleeps snores once in so many steps. */
const BREATH_STEPS = 110

const tell = ({ events }: Run, foe: Foe, what: "wakes" | "snores") => {
  const { kind, x, y, height } = foe
  events.push({ type: "antic", foe: kind, what, x, y: y - height })
}

/** Whoever is woken is dazed for as long as after a blow of its own. */
export const wake = (run: Run, foe: Foe) => {
  if (!foe.isAsleep) return
  foe.isAsleep = false
  setMood(foe, "rest")
  tell(run, foe, "wakes")
}

/** At the start of a run: whoever is in a room where foes sleep does so. */
export const layToSleep = (run: Run) => {
  run.castle.rooms.forEach(({ template }, i) => {
    if (!rooms[template].sleeps) return
    for (const foe of run.rooms[i].foes) foe.isAsleep = true
  })
}

/** Has them snore, and wakes whoever is hit, or is no longer alone on its floor. */
export const stepSleepers = (run: Run) => {
  const { events, hero, rooms: all, at, castle, step } = run
  const { sleeps } = rooms[castle.rooms[at].template]
  if (!sleeps) return
  for (const foe of all[at].foes) {
    if (!foe.isAsleep) continue
    const isHit = events.some(
      (event) => event.type === "foeHit" && event.foe === foe.id,
    )
    const isFound = isHit || (hero.isGrounded && hero.y === foe.y)
    if (sleeps === "lightly" && isFound) wake(run, foe)
    else if (step % BREATH_STEPS === BREATH_STEPS / 2) tell(run, foe, "snores")
  }
}
