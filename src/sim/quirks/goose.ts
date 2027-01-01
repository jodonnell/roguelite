import {
  type Body,
  boxOf,
  createBody,
  type Direction,
  holdStill,
  isLedgeAhead,
  moveBody,
  overlaps,
} from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import type { Loot } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import { hurtLightly } from "./hurtLightly"
import type { Quirk } from "./quirk"

export type Goose = Body & {
  facing: Direction
  /** It flies back to its ringer, through walls if it has to. */
  isFlying: boolean
  /** Steps since its last bite, and until it feels like the next. */
  sinceBite: number
  rest: number
}

const WIDTH = 50
const HEIGHT = 58
const SPEED = 10
const FLYING_SPEED = 15
const ACCELERATION = 0.9
const GRAVITY = 1.2
const REST_STEPS = 95
/** What it bites or eats has to be on its own floor, and this near. */
const LEVEL = 80
const FOE_WITHIN = 400
const CAKE_WITHIN = 700
/** It walks behind its ringer, and flies if that one is this far away. */
const BEHIND = 88
const LEFT_BEHIND = 560
const BITE = 0.4

const place = (goose: Goose, { x, y }: Pick<Body, "x" | "y">) => {
  Object.assign(goose, { x, y, vx: 0, vy: 0, isFlying: false })
  holdStill(goose)
}

const createGoose = ({ hero }: Run): Goose => ({
  // Not behind it, as that may be in a wall.
  ...createBody(hero.x, hero.y, WIDTH, HEIGHT),
  facing: hero.facing,
  isFlying: false,
  sinceBite: 1000,
  rest: REST_STEPS,
})

const nearestTo = <Thing extends Foe | Loot>(
  { x, y }: Goose,
  things: readonly Thing[],
  within: number,
): Thing | undefined => {
  const awayOf = (thing: Thing) => Math.abs(thing.x - x)
  return things
    .filter((one) => Math.abs(one.y - y) < LEVEL && awayOf(one) < within)
    .sort((a, b) => awayOf(a) - awayOf(b))[0]
}

const flyBack = (goose: Goose, { hero }: Run) => {
  const x = hero.x - goose.x
  const y = hero.y - goose.y
  const distance = Math.hypot(x, y)
  goose.facing = x < 0 ? -1 : 1
  if (distance > FLYING_SPEED) {
    holdStill(goose)
    goose.x += (x / distance) * FLYING_SPEED
    goose.y += (y / distance) * FLYING_SPEED
  } else if (hero.isGrounded) place(goose, hero)
  else {
    holdStill(goose)
    goose.x = hero.x
    goose.y = hero.y
  }
}

/** Runs to a place on its floor, but not over an edge. */
const runTo = (goose: Goose, run: Run, x: number, near: number) => {
  const { grid } = run.rooms[run.at]
  const far = x - goose.x
  const way = Math.abs(far) < near ? 0 : Math.sign(far)
  if (way !== 0) goose.facing = way > 0 ? 1 : -1
  const isAtEdge = goose.isGrounded && isLedgeAhead(goose, grid, goose.facing)
  const speed = isAtEdge ? 0 : way * SPEED
  goose.vx += Math.max(-ACCELERATION, Math.min(ACCELERATION, speed - goose.vx))
  if (isAtEdge && way !== 0) goose.vx = 0
  goose.vy += GRAVITY
  moveBody(goose, grid)
}

const bite = (goose: Goose, run: Run, foe: Foe) => {
  goose.sinceBite = 0
  goose.rest = REST_STEPS
  const { damage, cuts } = run.stats
  run.events.push({ type: "honk", x: goose.x, y: goose.y - HEIGHT })
  hurtLightly(run, foe, damage * cuts * BITE, goose.facing)
}

const eat = (run: Run, cake: Loot) => {
  const room = run.rooms[run.at]
  room.loot = room.loot.filter((other) => other !== cake)
  run.events.push({ type: "gobble", x: cake.x, y: cake.y })
}

export const goose: Quirk = {
  name: "Followed by a Goose",
  blurb: "A goose follows and bites your enemies. It also eats all the cake.",
  step(run) {
    const { odd, hero } = run
    odd.goose ??= createGoose(run)
    const { goose } = odd
    goose.sinceBite += 1
    goose.rest = Math.max(0, goose.rest - 1)
    const { foes, loot } = run.rooms[run.at]
    const aside = Math.abs(hero.x - goose.x)
    const over = Math.abs(hero.y - goose.y)
    // On a slope it is as far above or below its ringer as it is behind.
    const isLost =
      Math.hypot(aside, over) > LEFT_BEHIND ||
      (hero.isGrounded && over > LEVEL + aside)
    if (goose.isFlying) {
      flyBack(goose, run)
      return
    }
    const cakes = loot.filter(({ look }) => look === "cake")
    const cake = nearestTo(goose, cakes, CAKE_WITHIN)
    const foe =
      goose.rest === 0
        ? nearestTo(
            goose,
            foes.filter(({ safeSteps }) => safeSteps === 0),
            FOE_WITHIN,
          )
        : undefined
    const target = cake ?? foe
    if (!target && isLost) {
      goose.isFlying = true
      return
    }
    if (target) runTo(goose, run, target.x, 4)
    else runTo(goose, run, hero.x - hero.facing * BEHIND, 26)
    if (!target || !overlaps(boxOf(goose), boxOf(target))) return
    if (cake) eat(run, cake)
    else if (foe) bite(goose, run, foe)
  },
  react(run) {
    const { goose } = run.odd
    if (goose && run.events.some(({ type }) => type === "room")) {
      place(goose, run.hero)
    }
  },
}
