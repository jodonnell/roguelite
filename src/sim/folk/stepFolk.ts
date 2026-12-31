import { canOpen } from "@/src/sim/finds/offers"
import { pieceNear } from "@/src/sim/gear/ground"
import { lecternNear } from "@/src/sim/lecterns"
import { standNear } from "@/src/sim/stands"
import type { Run } from "@/src/sim/state"
import { keepBoons } from "./boons"
import type { Guest } from "./folk"
import { folkOf } from "./index"
import { warmthOf } from "./keepsakes"
import { endedOf } from "./tales"
import { say } from "./say"
import { beginTalk } from "./talk"

/** How near one has to be to talk to somebody, and how near a blow is felt. */
const TALKS_WITHIN = 150
const POKED_WITHIN = 110
/** For how long it is cross about that. */
const POKED_STEPS = 100

/** Whoever the hero is near enough to talk to, if up is for nothing else there. */
export const guestNear = (run: Run): Guest | undefined => {
  const { hero, at, folk } = run
  if (!hero.isGrounded || canOpen(run)) return undefined
  if (pieceNear(run) || standNear(run) || lecternNear(run)) return undefined
  const isNear = ({ room, x, y }: Guest) =>
    room === at && hero.y === y && Math.abs(hero.x - x) < TALKS_WITHIN
  return folk.guests
    .filter((guest) => isNear(guest) && !folkOf(guest.name).isBusy?.(guest))
    .sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))[0]
}

const poke = (run: Run, guest: Guest) => {
  guest.isPoked = Math.max(0, guest.isPoked - 1)
  const { hero, at } = run
  const isStruck =
    guest.room === at &&
    Math.abs(hero.x - guest.x) < POKED_WITHIN &&
    Math.abs(hero.y - guest.y) < POKED_WITHIN &&
    run.events.some(({ type }) => type === "swing")
  if (!isStruck) return
  guest.isPoked = POKED_STEPS
  say(run, guest, "poked")
}

/** What was given to the hero comes along into the next room. */
const comeAlong = (run: Run) => {
  const { folk, hero, stats, at } = run
  if (folk.at === at) return
  folk.at = at
  if (folk.wards > 0) hero.moths = stats.moths + folk.wards
  if (folk.seen.includes(at)) return
  folk.seen.push(at)
  const [host] = endedOf(folk.known).filter(
    (name) => folkOf(name).keepsake.warmth,
  )
  const health = Math.min(warmthOf(run), stats.health - hero.health)
  if (!host || health <= 0) return
  hero.health += health
  const { x, y } = hero
  run.events.push({
    type: "folk",
    folk: host,
    what: "warms",
    gold: 0,
    health,
    x,
    y,
  })
}

/** A moth that took a blow for the hero is gone. */
const countWards = ({ folk, hero, events }: Run) => {
  if (!events.some(({ type }) => type === "moth")) return
  folk.wards = Math.min(folk.wards, hero.moths)
}

/** Lets the folk do what they do, and listens for the key to talk to them. */
export const stepFolk = (run: Run) => {
  const { folk, hero, finds } = run
  keepBoons(run)
  countWards(run)
  comeAlong(run)
  for (const guest of folk.guests) {
    guest.wasX = guest.x
    guest.wasY = guest.y
    guest.steps += 1
    poke(run, guest)
    folkOf(guest.name).step?.(run, guest)
  }
  // Something else may have used that key up already.
  const isPressed = hero.held.up && !folk.held.up && hero.takeWait > 0
  folk.held = hero.held
  if (!isPressed || run.ending || finds.offer || hero.move !== "free") return
  const guest = guestNear(run)
  if (!guest) return
  hero.takeWait = 0
  beginTalk(run, guest)
}
