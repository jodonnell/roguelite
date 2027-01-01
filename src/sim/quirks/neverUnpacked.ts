import { scatterGold, spillCake } from "@/src/sim/loot"
import { daze } from "@/src/sim/pairs/pair"
import { draw } from "@/src/sim/random"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { isHeavy } from "@/src/sim/tricks/around"
import type { Quirk } from "./quirk"

/** What is in a suitcase. */
export type Packed = "laundry" | "picnic" | "purse"

export const MOST_CASES = 5
/** The lowest first: laundry is on top, as it was packed last. */
const AT_FIRST: readonly Packed[] = [
  ...(["purse", "picnic", "laundry", "purse", "laundry"] as const),
]
const PACKS: readonly Packed[] = ["laundry", "laundry", "picnic", "purse"]
const PURSE = 20
/** How far laundry flies, and how long it takes to get a sock off one's face. */
const FLIES = 430
const BLIND_STEPS = 100

const strew = ({ hero, rooms, at }: Run): number[] => {
  const hit = rooms[at].foes.filter(
    (foe) =>
      Math.hypot(foe.x - hero.x, foe.y - hero.y) < FLIES &&
      foe.safeSteps === 0 &&
      foe.heldSteps === 0 &&
      !isHeavy(foe),
  )
  for (const foe of hit) daze(foe, Math.max(foe.dazedSteps, BLIND_STEPS))
  return hit.map(({ id }) => id)
}

const burst = (run: Run, holds: Packed) => {
  const { x } = run.hero
  const y = run.hero.y - run.hero.height
  const foes = holds === "laundry" ? strew(run) : []
  if (holds === "picnic") spillCake(run, x, y)
  if (holds === "purse") {
    scatterGold(run, Math.round(PURSE * run.stats.goldShare), x, y)
  }
  run.events.push({ type: "caseBurst", x, y, holds, foes })
}

export const neverUnpacked: Quirk = {
  name: "Never Unpacked",
  blurb:
    "Get hurt: a suitcase bursts. Gold, cake or blinding socks fly out. 10% less health.",
  change(stats) {
    stats.health = Math.round(stats.health * 0.9)
  },
  react(run) {
    const { odd, events, at, rooms, hero } = run
    const cases = (odd.cases ??= [...AT_FIRST])
    if (events.some(({ type }) => type === "heroHurt")) {
      const top = cases.pop()
      if (top) burst(run, top)
    }
    const wonIn = (odd.wonIn ??= rooms.flatMap((room, i) =>
      isWon(room) ? [i] : [],
    ))
    if (!isWon(rooms[at]) || wonIn.includes(at)) return
    wonIn.push(at)
    if (cases.length >= MOST_CASES) return
    cases.push(PACKS[draw(run, PACKS.length)])
    events.push({ type: "packed", x: hero.x, y: hero.y })
  },
}
