import type { HappeningName } from "@/src/sim/happenings"
import type { GiftName } from "@/src/sim/happenings/gifts"
import { createLore } from "@/src/sim/happenings/lore"
import type { Lore, Scene } from "@/src/sim/happenings/happening"
import { openScene } from "@/src/sim/happenings/stepHappenings"
import type { Heir } from "@/src/sim/heirs"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import type { Stats } from "@/src/sim/stats"
import { play, playUntil, runIn } from "../play"

/** A room where there is peace, and floor enough for all of them. */
const HALL = `
##############################
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#........@...................#
##############################
`

type Options = Readonly<{
  lore?: Partial<Lore>
  gold?: number
  seed?: number
  stats?: Partial<Stats>
  heir?: Heir
}>

export const hall = ({ lore, gold = 0, ...options }: Options = {}): Run => {
  const run = runIn(HALL, options)
  run.gold = gold
  run.happenings.lore = { ...createLore(), ...lore }
  run.happenings.planned = []
  return run
}

type Seen = Readonly<{ run: Run; scene: Scene }>

/** Somebody small is the last of those who fought here. */
const leaveOne = (run: Run) => {
  const { hero, rooms, at } = run
  const room = rooms[at]
  const foe = createFoe("candleback", 9, hero.x + 420, hero.y)
  foe.isGrounded = true
  room.foes = [foe]
  room.lostFoes = 3
  room.fallen = [
    { x: 300, y: 300 },
    { x: 400, y: 300 },
  ]
}

/** It has just begun in there. */
export const witness = (name: HappeningName, options?: Options): Seen => {
  const run = hall(options)
  if (name === "whiteFlag") leaveOne(run)
  openScene(run, name)
  const { scene } = run.happenings
  if (!scene) throw new Error(`${name} doesn't begin`)
  return { run, scene }
}

export const hasGift = ({ happenings }: Run, name: GiftName) =>
  happenings.gifts.some((gift) => gift.name === name)

/** How it came out, or undefined as long as it goes on. */
export const cameOf = ({ happenings }: Run, name: HappeningName) =>
  happenings.lore.came[name]?.what

const LONG = 60 * 60
export const untilPart = (run: Run, part: string, keys: Partial<Input> = {}) =>
  playUntil(run, () => run.happenings.scene?.part === part, keys, LONG)
export const untilOver = (run: Run, keys: Partial<Input> = {}) =>
  playUntil(run, () => !run.happenings.scene?.isOpen, keys, LONG)

/** Walks to a place, and stands still there. */
export const walkTo = (run: Run, x: number) => {
  const { hero } = run
  const way = x > hero.x ? "right" : "left"
  const isThere = () => (way === "right" ? hero.x >= x - 20 : hero.x <= x + 20)
  playUntil(run, isThere, { [way]: true }, LONG)
  play(run, {}, 12)
}

/** Goes up to one of them, and strikes at it. */
export const strikeAt = (run: Run, x: number) => {
  const { hero } = run
  const side = hero.x < x ? -1 : 1
  if (Math.abs(hero.x - x) > 90) walkTo(run, x + side * 80)
  const isTurned = () => (x - hero.x) * hero.facing > 0
  play(run, { [x > hero.x ? "right" : "left"]: true }, 4, isTurned)
  play(run, {}, 1)
  play(run, { attack: true }, 2)
  return play(run, {}, 40)
}

export const jump = (run: Run) => {
  play(run, { jump: true }, 6)
  playUntil(run, ({ hero }) => hero.isGrounded)
}

export const actorOf = ({ actors }: Scene, look: string) => {
  const found = actors.find((actor) => actor.look === look)
  if (!found) throw new Error(`There is no ${look}`)
  return found
}
