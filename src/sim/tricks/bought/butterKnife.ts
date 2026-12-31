import { floorUnder, foeOf, hit, mightOf } from "@/src/sim/finds/harm"
import type { Direction } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { daze } from "@/src/sim/pairs/pair"
import { isHeavy, show } from "@/src/sim/tricks/around"
import type { Run } from "@/src/sim/state"
import { at, memoryOf, type Trick } from "./trick"

/** How much has to be struck for it, in plain blows. A single one counts for no more. */
const ASKED = [12, 10, 8]
const MOST_OF_ONE = 2
/** From its shadow on the floor until it is down, and for how long it stands there. */
export const KNIFE_FALLS = 24
export const KNIFE_STANDS = 26
/** How far to each side it cuts, and how high it is. */
export const KNIFE_ASIDE = 120
const KNIFE_HIGH = 12 * CELL
const DAMAGE = [7, 8, 9]
const SLIP_WITHIN = 440
const SLIP_STEPS = 70
/** How it goes along the floor at last. */
const SCRAPE_SPEED = 26
const SCRAPE_STEPS = 34
const SCRAPE_PART = 0.4

type Knife = {
  /** Its edge, on the floor. */
  x: number
  y: number
  wasX: number
  age: number
  /** Whom it is meant for, by number. */
  foe: number
  way: Direction
  struck: number[]
}

export const knifeOf = memoryOf("butterKnife", () => ({
  /** How much was struck since the hero was last hit. */
  saved: 0,
  knife: null as Knife | null,
}))

/** How near it is, from 0 to 1. */
export const knifeReady = (run: Run, level: number) =>
  Math.min(1, knifeOf(run).saved / at(level, ASKED))

const cut = (run: Run, knife: Knife, damage: number) => {
  for (const foe of [...run.rooms[run.at].foes]) {
    const isMet =
      Math.abs(foe.x - knife.x) < KNIFE_ASIDE + foe.width / 2 &&
      foe.y > knife.y - KNIFE_HIGH &&
      foe.y - foe.height < knife.y + CELL
    if (!isMet || knife.struck.includes(foe.id)) continue
    knife.struck.push(foe.id)
    hit(run, foe, damage, knife.x - knife.way)
  }
}

export const butterKnife: Trick = {
  hit(run, { foe, damage }, level) {
    const memory = knifeOf(run)
    const counts = Math.min(MOST_OF_ONE, damage / mightOf(run))
    memory.saved += counts
    if (memory.knife || memory.saved < at(level, ASKED)) return
    const { grid } = run.rooms[run.at]
    memory.saved = 0
    memory.knife = {
      x: foe.x,
      wasX: foe.x,
      y: floorUnder(grid, foe.x, foe.y - 1) ?? foe.y,
      age: 0,
      foe: foe.id,
      way: run.hero.facing,
      struck: [],
    }
    show(run, "butterKnife", "shadow", memory.knife, KNIFE_ASIDE)
  },
  hurt(run, _, level) {
    const memory = knifeOf(run)
    memory.saved = level > 1 ? memory.saved / 2 : 0
  },
  step(run, level) {
    const memory = knifeOf(run)
    const { knife } = memory
    if (!knife) return
    // It stays behind with the room that it was in.
    if (run.events.some(({ type }) => type === "room")) {
      memory.knife = null
      return
    }
    knife.age += 1
    knife.wasX = knife.x
    const foe = foeOf(run, knife.foe)
    if (foe && knife.age < KNIFE_FALLS / 2) knife.x = foe.x
    const damage = mightOf(run) * at(level, DAMAGE)
    if (knife.age === KNIFE_FALLS) {
      show(run, "butterKnife", "falls", knife, KNIFE_ASIDE)
      cut(run, knife, damage)
      if (level > 1) {
        for (const other of run.rooms[run.at].foes) {
          const isNear =
            Math.abs(other.x - knife.x) < SLIP_WITHIN &&
            Math.abs(other.y - knife.y) < CELL
          if (isNear && !isHeavy(other)) daze(other, SLIP_STEPS)
        }
      }
      if (level > 2) knife.struck = []
    }
    const since = knife.age - KNIFE_FALLS - KNIFE_STANDS
    if (since === 0 && level > 2) show(run, "butterKnife", "scrapes", knife)
    if (since >= 0 && level > 2) {
      knife.x += knife.way * SCRAPE_SPEED
      cut(run, knife, damage * SCRAPE_PART)
    }
    if (since >= (level > 2 ? SCRAPE_STEPS : 0)) memory.knife = null
  },
}
