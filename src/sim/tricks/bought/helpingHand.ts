import type { Direction } from "@/src/sim/body"
import { hit, mightOf } from "@/src/sim/finds/harm"
import { SCREEN_WIDTH } from "@/src/sim/grid"
import { cutShots } from "@/src/sim/stepShots"
import type { Run } from "@/src/sim/state"
import { show } from "@/src/sim/tricks/around"
import { at, isByKnack, memoryOf, type Trick } from "./trick"

/** So much the knack has to do, in plain blows, and a single hit counts for this most. */
const ASKED = [12, 10, 8]
const MOST_OF_ONE = 1.5
const LEAST_OF_ONE = 0.35
const DAMAGE = [4.5, 6, 6]
const SPEED = 30
export const HAND_WIDE = 230
export const HAND_HIGH = 250
/** It comes in from so far behind the hero, and goes as far ahead. */
const FAR = SCREEN_WIDTH * 0.62

type Hand = {
  x: number
  wasX: number
  /** Its lower edge. */
  y: number
  way: Direction
  /** Where it began. */
  from: number
  struck: number[]
  /** How often it still turns round. */
  turns: number
}

export const handOf = memoryOf("helpingHand", () => ({
  saved: 0,
  hand: null as Hand | null,
}))

export const handReady = (run: Run, level: number) =>
  Math.min(1, handOf(run).saved / at(level, ASKED))

const boxOfHand = ({ x, y }: Hand) => ({
  left: x - HAND_WIDE / 2,
  right: x + HAND_WIDE / 2,
  top: y - HAND_HIGH,
  bottom: y,
})

export const helpingHand: Trick = {
  hit(run, blow, level) {
    if (!isByKnack(blow)) return
    const memory = handOf(run)
    if (memory.hand) return
    const much = Math.min(MOST_OF_ONE, blow.damage / mightOf(run))
    memory.saved += Math.max(LEAST_OF_ONE, much)
    if (memory.saved < at(level, ASKED)) return
    const { hero } = run
    const way = blow.foe.x < hero.x ? -1 : 1
    const x = hero.x - way * FAR
    memory.saved = 0
    memory.hand = {
      x,
      wasX: x,
      y: hero.y + 10,
      way,
      from: x,
      struck: [],
      turns: level > 2 ? 1 : 0,
    }
    show(run, "helpingHand", "comes", hero, HAND_HIGH)
  },
  step(run, level) {
    const memory = handOf(run)
    const { hand } = memory
    if (!hand) return
    if (run.events.some(({ type }) => type === "room")) {
      memory.hand = null
      return
    }
    hand.wasX = hand.x
    hand.x += hand.way * SPEED
    const box = boxOfHand(hand)
    for (const foe of run.rooms[run.at].foes) {
      const isMet =
        Math.abs(foe.x - hand.x) < (HAND_WIDE + foe.width) / 2 &&
        foe.y > box.top &&
        foe.y - foe.height < box.bottom
      if (!isMet || hand.struck.includes(foe.id)) continue
      hand.struck.push(foe.id)
      show(run, "helpingHand", "sweeps", { x: foe.x, y: foe.y }, foe.width)
      hit(run, foe, mightOf(run) * at(level, DAMAGE), hand.x - hand.way * 1000)
    }
    if (level > 2) cutShots(run, box)
    if (Math.abs(hand.x - hand.from) < FAR * 2) return
    if (hand.turns === 0) memory.hand = null
    else {
      const way = hand.way > 0 ? -1 : 1
      Object.assign(hand, { way, from: hand.x, struck: [], turns: 0 })
    }
  },
}
