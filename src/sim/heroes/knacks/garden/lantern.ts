import { type Direction, overlaps } from "@/src/sim/body"
import { effortOfBlow } from "@/src/sim/conjure"
import { isStoneAt } from "@/src/sim/grid"
import { ownStats } from "@/src/sim/ringers"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import { powerOf, swingBox } from "@/src/sim/strike"
import { type Bolt, createBolt } from "./bolts"
import { heartOf, type Place } from "./flower"

/** How hard a light hits, as a part of her damage. */
const POWER = { small: 1.65, most: 3.1, full: 7.4 }
/** How far from her a light begins. */
export const LIGHT_AHEAD = 52
/** How much a light throws her back or up. */
const FULL_KICK = 7
const KICK_UP = 6
/** While she throws she hardly falls. */
const HANGS = 1

type Light = Readonly<{
  way: Place
  isFull: boolean
  /** How much of a large one has gathered, from 0 to 1. */
  part: number
}>

const boltsOf = ({ hero }: Run): { bolts: Bolt[]; nextBolt: number } | null =>
  hero.knack?.of === "foxglove" ? hero.knack : null

/** Whoever is as near as this is too close for a light, however far her weapon gets. */
const CLOSE = 120

/** Whoever is close enough to be pushed is too close for a light. */
const isCrowded = (run: Run): boolean => {
  const { hero, stats } = run
  const { reach, ...blow } = { reach: stats.reach, ...hero.blow }
  const near = { ...blow, reach: Math.min(reach, CLOSE) }
  const box = swingBox({ ...hero, blow: near }, stats)
  return (
    !!box &&
    run.rooms[run.at].foes.some(
      (foe) =>
        foe.safeSteps === 0 && boxesOf(foe).some((one) => overlaps(box, one)),
    )
  )
}

/** What a light takes as it is lit, before it grows or fades. */
export const strengthOfLight = (run: Run, isFull: boolean, part: number) => {
  const { small, most, full } = POWER
  const power = isFull ? full : small + (most - small) * part
  // Not of the push, which is the blow that she is at. And who waits for a large
  // light has waited for that alone.
  const hero = { ...run.hero, blow: null, charge: 0 }
  return powerOf({ ...run, hero }) * power
}

/** Lets a light out of the lantern, unless somebody stands right before it. */
export const castLight = (run: Run, { way, isFull, part }: Light) => {
  const { hero, stats, events } = run
  const state = boltsOf(run)
  if (!state) return
  const heart = heartOf(hero)
  const lantern = {
    x: heart.x + way.x * LIGHT_AHEAD,
    y: heart.y + way.y * LIGHT_AHEAD,
  }
  const tell = (what: string, force = 0) =>
    events.push({ type: "knack", hero: "foxglove", what, force, ...lantern })
  if (isCrowded(run)) {
    tell("push", isFull ? 0.2 : 0)
    return
  }
  const { grid } = run.rooms[run.at]
  const from = isStoneAt(grid, lantern.x, lantern.y) ? heart : lantern
  state.bolts.push(
    createBolt({
      id: state.nextBolt,
      ...from,
      way,
      // Her light is her own, whatever she holds.
      reach: ownStats(run).reach,
      damage: strengthOfLight(run, isFull, part),
      isFull,
      effort: effortOfBlow(run),
      helpings: stats.helpings,
    }),
  )
  state.nextBolt += 1
  tell(isFull ? "full light" : "light", isFull ? 0.12 : 0)
  if (!hero.isGrounded) {
    hero.vy = Math.min(hero.vy, way.y > 0 ? -KICK_UP : HANGS)
  }
  if (!isFull) return
  const back: Direction = way.x < 0 ? 1 : -1
  if (way.x !== 0) hero.vx = back * FULL_KICK
  if (way.y > 0) hero.vy = -KICK_UP * 2
}
