import { boxOf, middleOf } from "@/src/sim/body"
import { isFree } from "@/src/sim/champions/court"
import { colorRoom } from "@/src/sim/color"
import type { Foe } from "@/src/sim/foes/foe"
import { REST_STEPS } from "@/src/sim/foes/tureen"
import { CELL, SCREEN_HEIGHT } from "@/src/sim/grid"
import { spillCake } from "@/src/sim/loot"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { nextIdIn } from "@/src/sim/room"
import type { Room, Run } from "@/src/sim/state"
import { createFoe, kindOf } from "@/src/sim/stepFoes"
import type { Candle } from "./candle"
import { tellOf } from "./candles"

/** What the kitchen keeps in mind of a lord. */
export type Soup = {
  /** For how many steps nobody has been served. */
  steps: number
  bowls: number
  /** How well each lord of this hall was at first, by number. */
  whole: Record<number, number>
}

/** A lord who has less than this part of its health is unwell. */
const UNWELL = 0.8
const COMES_AFTER = 5 * STEPS_PER_SECOND
const NEXT_AFTER = 12 * STEPS_PER_SECOND
/** So that no fight goes on for ever. */
const MOST = 4
/** What a bowl does good, as a part of all of a lord's health. */
const HEALS = 0.1

/** In a long hall it comes in no farther from the hero: what is a screen away rests. */
const FARTHEST = 28 * CELL
const nearer = ({ hero }: Run, bowl: Foe): Foe => {
  bowl.x = Math.max(hero.x - FARTHEST, Math.min(hero.x + FARTHEST, bowl.x))
  return bowl
}

export const newSoup = (): Soup => ({ steps: 0, bowls: 0, whole: {} })

const isLord = ({ kind }: Foe) => !!kindOf(kind).isBoss
const isBowl = ({ kind }: Foe) => kind === "tureen"

const wellness = ({ whole }: Soup, { id, health }: Foe) =>
  health / (whole[id] ?? health)

/** The soup is poured over a lord. */
export const serve = (run: Run, bowl: Foe, lord: Foe) => {
  const whole = run.candles.soup.whole[lord.id] ?? lord.health
  const { x, y } = middleOf(lord)
  lord.health = Math.max(
    lord.health,
    Math.min(whole, lord.health + whole * HEALS),
  )
  tellOf(run, "secondHelping", "served", { x, y }, bowl.width)
}

/**
 * It comes in high up on the screen of the hero, on the side where the lord isn't: what
 * is further away rests.
 */
const send = (run: Run, room: Room, lord: Foe) => {
  const wide = room.grid[0].length * CELL
  const sides = [3 * CELL, wide - 3 * CELL].sort(
    (a, b) => Math.abs(b - lord.x) - Math.abs(a - lord.x),
  )
  const top = Math.floor((run.hero.y - 1) / SCREEN_HEIGHT) * SCREEN_HEIGHT
  const places = [4, 5, 6, 8].flatMap((row) =>
    sides.map((x) => createFoe("tureen", nextIdIn(room), x, top + row * CELL)),
  )
  const bowl = places.find((one) => isFree(room, boxOf(nearer(run, one))))
  if (!bowl) return
  bowl.aimX = lord.id
  room.foes.push(bowl)
  room.lostFoes += 1
  run.candles.soup.bowls += 1
  tellOf(run, "secondHelping", "comes", middleOf(bowl))
}

const clearAway = (room: Room, bowl: Foe) => {
  room.foes = room.foes.filter((foe) => foe !== bowl)
  room.lostFoes -= 1
  colorRoom(room)
}

export const secondHelping: Candle = {
  name: "The Second Helping",
  rule: "Soup flies in to heal the boss. Break the bowl, and get a cake instead.",
  riches: 0.05,
  flame: "#ffc49a",
  step(run) {
    const { candles, rooms, at, events } = run
    if (candles.at !== at) candles.soup = newSoup()
    const { soup } = candles
    const room = rooms[at]
    const lords = room.foes.filter(isLord)
    const bowl = room.foes.find(isBowl)
    for (const event of events) {
      if (event.type !== "foeFell" || event.kind !== "tureen") continue
      room.lostFoes -= 1
      spillCake(run, event.x, event.y)
      tellOf(run, "secondHelping", "breaks", event)
    }
    if (bowl) {
      soup.steps = 0
      const isDone = bowl.mood === "rest" && bowl.moodSteps >= REST_STEPS
      if (isDone || lords.length === 0) clearAway(room, bowl)
      return
    }
    if (lords.length === 0 || run.ending) return
    for (const { id, health } of lords) soup.whole[id] ??= health
    // Nobody eats who is just getting up again.
    const unwell = lords
      .filter((lord) => lord.safeSteps === 0 && wellness(soup, lord) < UNWELL)
      .sort((a, b) => wellness(soup, a) - wellness(soup, b))
    if (unwell.length === 0 || soup.bowls >= MOST) return
    soup.steps += 1
    if (soup.steps < (soup.bowls === 0 ? COMES_AFTER : NEXT_AFTER)) return
    send(run, room, unwell[0])
  },
}
