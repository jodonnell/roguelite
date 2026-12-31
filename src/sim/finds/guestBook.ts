import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Find, Thing } from "./find"
import {
  foesNear,
  hasFind,
  helpOf,
  heroMiddle,
  nip,
  putThing,
  tell,
} from "./harm"
import { putJar } from "./pottersApology"

const MOST_GUESTS = 3
/** For so many steps with somebody to fight each of them stays. */
const STAYS = 900
/** It gets up before it does anything. */
const RISES = 40
/** From so near it strikes, a while after it is seen to mean it. */
const REACH = 70
export const GUEST_WINDUP = 24
const RESTS = 26
const SPEED = 8
const BLOW = 0.8

const guestsOf = ({ finds: { things } }: Run) =>
  things.filter(({ find, age, lasts }) => find === "guestBook" && age < lasts)

const goTo = (guest: Thing, x: number, y: number) => {
  const away = Math.hypot(x - guest.x, y - guest.y)
  const part = Math.min(1, SPEED / (away || 1))
  guest.x += (x - guest.x) * part
  guest.y += (y - guest.y) * part
}

/** Keeps the hero company until there is somebody to fight. */
const wait = (run: Run, guest: Thing) => {
  guest.lasts += 1
  guest.since = null
  guest.facing = run.hero.facing
  const { x, y } = heroMiddle(run)
  const place = guestsOf(run).indexOf(guest) + 1
  if (guest.age > RISES) goTo(guest, x - run.hero.facing * place * 85, y - 20)
}

const fight = (run: Run, guest: Thing) => {
  const [foe] = foesNear(run, guest, Infinity).filter(
    ({ safeSteps }) => safeSteps === 0,
  )
  if (!foe) {
    wait(run, guest)
    return
  }
  if (guest.age <= RISES) return
  guest.facing = foe.x < guest.x ? -1 : 1
  if (guest.since === null) {
    const middle = foe.y - foe.height / 2
    if (foesNear(run, guest, REACH).includes(foe)) guest.since = guest.age
    else goTo(guest, foe.x, middle)
    return
  }
  const steps = guest.age - guest.since
  if (steps === GUEST_WINDUP) {
    for (const near of foesNear(run, guest, REACH * 1.5).slice(0, 1)) {
      tell(run, "guestBook", { x: near.x, y: near.y - near.height / 2 }, 36)
      nip(run, near, helpOf(run) * BLOW, guest.x)
    }
  }
  if (steps >= GUEST_WINDUP + RESTS) guest.since = null
}

export const guestBook: Find = {
  name: "The Late Guests' Book",
  line: "Whoever signs it may stay a little longer. They all sign.",
  does: "Killed enemies fight for you as ghosts.",
  more: "Up to 3 at once. They follow you through doors.",
  theme: "helpers",
  comesAlong: true,
  enter(run) {
    const { x, y } = heroMiddle(run)
    for (const guest of guestsOf(run)) {
      Object.assign(guest, { x, y, wasX: x, wasY: y, since: null })
    }
  },
  on: {
    foeFell(run, { kind, rank, x, y }) {
      if (rank === "copy" || kindOf(kind).isBoss) return
      const [oldest, ...others] = guestsOf(run)
      if (others.length + 1 >= MOST_GUESTS) oldest.lasts = 0
      putThing(run, { find: "guestBook", x, y, kind, lasts: STAYS })
      tell(run, "guestBook", { x, y }, 90)
    },
  },
  move(run, guest) {
    fight(run, guest)
    // Whoever has to go does so with a bang.
    if (guest.age >= guest.lasts && hasFind(run, "pottersApology")) {
      putJar(run, guest)
    }
  },
}
