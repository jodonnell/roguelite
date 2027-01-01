import type { Direction } from "@/src/sim/body"
import { type Foe, foeWith } from "@/src/sim/foes/foe"
import { isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { ignite } from "./burn"
import { crowdMight, goAlong, isLoose } from "./crowd"
import type { Find, Thing } from "./find"
import { foesNear, hit, nip, putThing, tell } from "./harm"

/** So fast whoever is hit flies, and for so long, if nobody is in the way. */
const SPEED = 19
const FLY_STEPS = 24
/** Heads knock together from so near. */
const TOUCH = 12
const KNOCK = 0.8
/** What whoever flies has of it itself, and what a wall does. */
const OWN_PART = 0.5
const WALL = 0.8
/** One that leaned on a wall hasn't flown into it. */
const RUN_UP = 5
const BOUNCES = 6
/** The skittle that is left of whoever fell. */
const PIN = { reach: 34, speed: 21 }

const throwFoe = (run: Run, foe: Foe, facing: Direction, struck: number[]) => {
  if (!isLoose(foe)) return
  for (const thing of run.finds.things) {
    if (thing.find === "oneSkittle" && thing.foe === foe.id) thing.lasts = 0
  }
  putThing(run, {
    find: "oneSkittle",
    x: foe.x,
    y: foe.y - foe.height / 2,
    foe: foe.id,
    reach: Math.max(foe.width, foe.height) / 2 + TOUCH,
    facing,
    lasts: FLY_STEPS,
  })
  run.finds.things[run.finds.things.length - 1].struck = [...struck, foe.id]
}

const boom = (run: Run, { x, y }: Thing) =>
  tell(run, "oneSkittle", { x, y }, 38)

/** Knocks into somebody, who flies on. Tells whether there was one. */
const knockInto = (run: Run, flier: Thing, foe?: Foe): boolean => {
  const met = foesNear(run, flier, foe ? foe.width / 2 + TOUCH : PIN.reach)
  const other = met.find(
    ({ id, safeSteps }) => !flier.struck.includes(id) && safeSteps === 0,
  )
  if (!other) return false
  flier.lasts = 0
  boom(run, flier)
  if (foe && run.finds.burning.some((one) => one.foe === foe.id)) {
    ignite(run, other)
  }
  hit(run, other, crowdMight(run) * KNOCK, flier.x - flier.facing * 400)
  throwFoe(run, other, flier.facing, flier.struck)
  if (foe) {
    foe.vx = 0
    nip(run, foe, crowdMight(run) * KNOCK * OWN_PART, flier.x)
  }
  return true
}

const rollOn = (run: Run, pin: Thing) => {
  pin.x += pin.facing * PIN.speed
  if (knockInto(run, pin)) return
  const { grid } = run.rooms[run.at]
  if (!isStoneAt(grid, pin.x + pin.facing * PIN.reach, pin.y)) return
  pin.lasts = 0
  boom(run, pin)
}

export const oneSkittle: Find = {
  name: "The One Skittle",
  line: "The other eight won't say how it got away.",
  does: "Enemies you hit fly into each other.",
  more: "Walls hurt them, too. Heavy enemies don't fly.",
  theme: "crowds",
  on: {
    foeHit(run, { foe: id, direction, isLight }, isOwn) {
      const foe = foeWith(run, id)
      if (isOwn && foe && !isLight) throwFoe(run, foe, direction, [])
    },
    foeFell(run, { x, y, kind, direction, rank }, isOwn) {
      if (!isOwn || rank === "copy") return
      putThing(run, {
        find: "oneSkittle",
        x,
        y,
        kind,
        facing: direction,
        reach: PIN.reach,
        lasts: FLY_STEPS,
      })
    },
  },
  move(run, flier) {
    if (flier.foe === null) {
      rollOn(run, flier)
      return
    }
    const foe = goAlong(run, flier)
    if (!foe || !isLoose(foe)) {
      flier.lasts = 0
      return
    }
    if (knockInto(run, flier, foe)) return
    if (foe.hitWall) {
      flier.lasts = 0
      if (flier.age < RUN_UP) return
      boom(run, flier)
      nip(run, foe, crowdMight(run) * WALL, flier.x - flier.facing)
      foe.vx = -flier.facing * BOUNCES
      return
    }
    foe.vx = flier.facing * SPEED
    foe.stunSteps = Math.max(foe.stunSteps, 2)
  },
}
