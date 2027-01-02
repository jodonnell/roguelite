import { cosOf, sinOf } from "@/src/sim/angles"
import { type Box, type Direction, overlaps } from "@/src/sim/body"
import { chargeSpell } from "@/src/sim/conjure"
import { type Grid, isStoneAt } from "@/src/sim/grid"
import { ownStats } from "@/src/sim/heirs"
import { hitIn } from "@/src/sim/hits"
import type { Run } from "@/src/sim/state"
import { cutShots } from "@/src/sim/stepShots"
import { boxOfFlower, type Flower, isOutside, type Place } from "./flower"

/*
 * The lights that the witch throws from her lantern. A small one is split by a
 * flower, and a large one grows there. Neither gets across a screen by itself, and
 * both fade on their way, until a flower lights them anew.
 */

export type Bolt = {
  id: number
  x: number
  y: number
  wasX: number
  wasY: number
  vx: number
  vy: number
  /** How wide it is. */
  size: number
  damage: number
  /** A large one, which goes through all but walls. */
  isFull: boolean
  /** It has come out of a flower that has split it. */
  isSplit: boolean
  /** For how many more steps it flies, and for how many it was lit. */
  left: number
  lit: number
  /** What it brings a found spell once it hits, as it was to throw it. */
  effort: number
  /** To how many more foes it turns after the next. */
  helpings: number
  /** What it has hit, and the flowers that it has gone through, by number. */
  struck: number[]
  fed: number[]
}

/** Whether a light that hits just now gets through all that guards. */
export type Blaze = { isBlazing: boolean }

const LOOKS = {
  small: { size: 40, speed: 21, far: 5.8 },
  full: { size: 74, speed: 18, far: 7.5 },
}
type Kind = (typeof LOOKS)["small"]

/**
 * What a light takes just as it is lit, and as it goes out, as a part of its damage.
 * So it pays to go near, or to have a flower there that lights it anew.
 */
const BRIGHT = 1.6
const FAINT = 0.25

const PUSH = 1.5
/** A small one is felt less than a blow, as there are many. */
const FREEZE = 3
const FULL_FREEZE = 7
/** How far apart a flower sends the parts of a light, and what each of them takes. */
const APART = 0.27
const SPLIT_PART = 0.85
/** What it gains by each flower that doesn't split it. */
const GROWS = 1.25
const DAMAGE_GROWS = 1.6
/** From so near it finds another foe, if it wants more. */
const MORE_WITHIN = 560

const turned = ({ x, y }: Place, by: number): Place => ({
  x: x * cosOf(by) - y * sinOf(by),
  y: x * sinOf(by) + y * cosOf(by),
})

/** For how many steps a light flies, with an arm as long as this. */
const stepsFor = ({ speed, far }: Kind, reach: number) =>
  Math.round((reach * far) / speed)

/** How far a small one gets by itself. */
export const wayToGo = (reach: number) => reach * LOOKS.small.far

const kindOf = (isFull: boolean): Kind => (isFull ? LOOKS.full : LOOKS.small)

type NewBolt = Place &
  Pick<Bolt, "id" | "damage" | "isFull" | "effort" | "helpings"> &
  Readonly<{ way: Place; reach: number }>

export const createBolt = ({
  way,
  reach,
  x,
  y,
  isFull,
  ...rest
}: NewBolt): Bolt => {
  const kind = kindOf(isFull)
  const lit = stepsFor(kind, reach)
  return {
    ...rest,
    x,
    y,
    wasX: x,
    wasY: y,
    vx: way.x * kind.speed,
    vy: way.y * kind.speed,
    size: kind.size,
    isFull,
    isSplit: false,
    left: lit,
    lit,
    struck: [],
    fed: [],
  }
}

/** Where a light goes in one step, by itself. Tells whether it still flies. */
export const flyBolt = (bolt: Bolt, grid: Grid): boolean => {
  bolt.wasX = bolt.x
  bolt.wasY = bolt.y
  bolt.x += bolt.vx
  bolt.y += bolt.vy
  bolt.left -= 1
  return (
    bolt.left > 0 && !isOutside(grid, bolt) && !isStoneAt(grid, bolt.x, bolt.y)
  )
}

/** How bright it still is: 1 as it is lit, and 0 as it goes out. */
export const glowOf = ({ left, lit }: Bolt): number =>
  Math.max(0, Math.min(1, left / lit))

/** What it takes from whoever it hits now. */
export const powerOfBolt = (bolt: Bolt): number =>
  bolt.damage * (FAINT + (BRIGHT - FAINT) * glowOf(bolt))

/** All that it goes over in this step. */
export const boxOfBolt = ({ x, y, wasX, wasY, size }: Bolt): Box => ({
  left: Math.min(x, wasX) - size / 2,
  right: Math.max(x, wasX) + size / 2,
  top: Math.min(y, wasY) - size / 2,
  bottom: Math.max(y, wasY) + size / 2,
})

/**
 * What a flower makes of a light that gets to it: three of a small one, and
 * otherwise a stronger one. Tells what flies on, or null if it met no new flower.
 */
export const feed = (
  bolt: Bolt,
  flowers: readonly Flower[],
  reach: number,
): Readonly<{ bolts: Bolt[]; flower: Flower; isSplit: boolean }> | null => {
  const box = boxOfBolt(bolt)
  const flower = flowers.find(
    (one) => !bolt.fed.includes(one.id) && overlaps(box, boxOfFlower(one)),
  )
  if (!flower) return null
  const fed = [...bolt.fed, flower.id]
  const left = stepsFor(kindOf(bolt.isFull), reach)
  const lit = left
  if (bolt.isFull || bolt.isSplit) {
    const size = bolt.size * GROWS
    const damage = bolt.damage * DAMAGE_GROWS
    const grown = { ...bolt, fed, left, lit, size, damage }
    return { bolts: [grown], flower, isSplit: false }
  }
  const bolts = [0, APART, -APART].map((by) => {
    const { x: vx, y: vy } = turned({ x: bolt.vx, y: bolt.vy }, by)
    const damage = bolt.damage * SPLIT_PART
    const struck = [...bolt.struck]
    const effort = bolt.effort / 3
    const part = { ...bolt, vx, vy, damage, effort, struck, fed, left, lit }
    return { ...part, isSplit: true }
  })
  return { bolts, flower, isSplit: true }
}

/** Turns it to the nearest foe that it hasn't hit yet, if it wants one more. */
const goOn = (run: Run, bolt: Bolt, reach: number): boolean => {
  if (bolt.helpings === 0) return false
  const [next] = run.rooms[run.at].foes
    .filter(({ id }) => !bolt.struck.includes(id))
    .map(({ x, y, height }) => ({ x: x - bolt.x, y: y - height / 2 - bolt.y }))
    .map((way) => ({ ...way, far: Math.hypot(way.x, way.y) || 1 }))
    .filter(({ far }) => far < MORE_WITHIN)
    .sort((a, b) => a.far - b.far)
  if (!next) return false
  const kind = kindOf(bolt.isFull)
  bolt.vx = (next.x / next.far) * kind.speed
  bolt.vy = (next.y / next.far) * kind.speed
  bolt.lit = stepsFor(kind, reach)
  bolt.left = bolt.lit
  bolt.helpings -= 1
  bolt.damage *= run.stats.helpingGrows
  return true
}

/** Hits what is in its way. Tells whether it still flies after that. */
const strike = (run: Run, bolt: Bolt, reach: number, blaze: Blaze): boolean => {
  const box = boxOfBolt(bolt)
  if (bolt.isFull) cutShots(run, box)
  const { length: before } = run.events
  const { freeze } = run
  const direction: Direction = (bolt.vx || run.hero.facing) < 0 ? -1 : 1
  // A flower has made it burn.
  blaze.isBlazing = bolt.isFull && bolt.fed.length > 0
  const hasHit = hitIn(run, box, () => powerOfBolt(bolt), {
    kind: "shot",
    struck: bolt.struck,
    wayTo: () => direction,
    pushTo: () => PUSH,
    isLight: !bolt.isFull,
  })
  blaze.isBlazing = false
  if (!hasHit) return true
  const events = run.events.slice(before)
  const has = (type: string) => events.some((event) => event.type === type)
  const hasFelled = has("foeFell")
  if (!hasFelled) {
    const felt = bolt.isFull ? FULL_FREEZE : FREEZE
    run.freeze = Math.max(freeze, felt)
  }
  const [first] = events.filter(({ type }) => type === "foeHit")
  if (first) {
    chargeSpell(run, [first], bolt.effort)
    bolt.effort = 0
  }
  // What guards itself stops a large one, too.
  if (bolt.isFull) return !has("clang")
  if (goOn(run, bolt, reach)) return true
  // Whoever falls to it doesn't stop it, and lights it anew.
  if (hasFelled) bolt.left = bolt.lit
  return hasFelled
}

type Told = (
  what: "split" | "grow" | "fade",
  at: Place,
  flower?: Flower,
) => void

/** Moves all lights on, through flowers and into foes. */
export const stepBolts = (
  run: Run,
  bolts: readonly Bolt[],
  flowers: readonly Flower[],
  tell: Told,
  blaze: Blaze,
): Bolt[] => {
  const { grid } = run.rooms[run.at]
  if (bolts.length === 0) return []
  const { reach } = ownStats(run)
  return bolts.flatMap((bolt) => {
    if (!flyBolt(bolt, grid)) {
      tell("fade", bolt)
      return []
    }
    const fed = feed(bolt, flowers, reach)
    if (fed) tell(fed.isSplit ? "split" : "grow", bolt, fed.flower)
    return (fed?.bolts ?? [bolt]).filter((one) =>
      strike(run, one, reach, blaze),
    )
  })
}
