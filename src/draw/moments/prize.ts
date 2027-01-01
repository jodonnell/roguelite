import { Container } from "pixi.js"
import { isWon } from "@/src/sim/room"
import { spells } from "@/src/sim/spells"
import type { Run } from "@/src/sim/state"
import { clamp01, mix, placeOf, smooth } from "../between"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { printOf } from "../gear/blueprint"
import { BLUES } from "../gear/colors"
import { spellLooks } from "../spells"
import { turns } from "../turns"
import { words } from "../words"
import { createRays } from "./rays"

/*
 * A blueprint or a spell that was just taken is held up over the hero for a moment, in
 * its own light. Then it comes down into the hand. It goes with the
 * hero, so nobody has to wait for it, and while there is a fight it is over at once.
 */

type Prize = Readonly<{
  name: string
  glass: Glass
  /** The middle of its glass, and how large it is shown. */
  middle: readonly [number, number]
  size: number
  turn: number
  color: string
  /** Whether it is a sheet, which is unrolled from its top to its foot. */
  isRolled: boolean
}>

type Shown = Prize &
  Readonly<{
    view: Container
    thing: Container
    rays: ReturnType<typeof createRays>
    title: ReturnType<typeof words>
    holds: number
  }>

const COMES = 11
const HOLDS = 40
/** While somebody still wants to fight. */
const HOLDS_IN_FIGHT = 4
const GOES = 13
/** A sheet is open after so many more, and this high while it is rolled up. */
const UNROLLS = 17
const ROLLED = 0.16
/** How far over its feet the hero holds it, and where its hand is. */
const OVER = 246
const HAND = 66
const LEAST_Y = 176
/** The longest side of what is held up. */
const LONG = 150
const REACH = 190
const NAME_OVER = 112

const middleOf = (glass: Glass) => {
  const all = glass.flatMap(({ points }) => points)
  const ends = [0, 1].map((from) => {
    const some = all.filter((_, i) => i % 2 === from)
    return [Math.min(...some), Math.max(...some)] as const
  })
  const [[left, right], [top, bottom]] = ends
  return {
    middle: [(left + right) / 2, (top + bottom) / 2] as const,
    size: LONG / Math.max(right - left, bottom - top),
  }
}

const printTaken = (run: Run): Prize | null => {
  const event = run.events.find((one) => one.type === "printTaken")
  if (event?.type !== "printTaken") return null
  const glass = printOf(event)
  // Its name is on the plate over the room: see `hud/found.ts`.
  const of = { ...middleOf(glass), turn: 0, color: BLUES[0] }
  return { name: "", glass, ...of, isRolled: true }
}

const spellOf = ({ spell }: Run): Prize | null => {
  if (!spell) return null
  const { emblem, colors } = spellLooks[spell.name]
  const { name } = spells[spell.name]
  return {
    name,
    glass: emblem,
    ...middleOf(emblem),
    turn: 0,
    color: colors[0],
    isRolled: false,
  }
}

export const createPrizeView = () => {
  const view = new Container()
  let shown: Shown | null = null
  let seen: Run | null = null
  let spell: string | undefined
  let age = 0

  const drop = () => {
    shown?.view.destroy({ children: true })
    shown = null
  }
  const hold = (run: Run, prize: Prize) => {
    drop()
    const rays = createRays(prize.color)
    const picture = createPart(prize.glass).view
    picture.pivot.set(...prize.middle)
    picture.scale.set(prize.size)
    picture.rotation = prize.turn
    const thing = new Container({ children: [picture] })
    const title = words(prize.name, 0, -NAME_OVER, {
      size: 40,
      color: "#fff0b8",
      hasEdge: true,
    })
    const all = new Container({ children: [rays.view, thing, title] })
    view.addChild(all)
    const holds = isWon(run.rooms[run.at]) ? HOLDS : HOLDS_IN_FIGHT
    shown = { ...prize, view: all, thing, rays, title, holds }
    age = 0
  }

  return {
    view,
    step(run: Run) {
      const isNew = run !== seen
      if (isNew) drop()
      seen = run
      const { name } = run.spell ?? {}
      const learned = name !== spell && !isNew ? spellOf(run) : null
      spell = name
      const taken = printTaken(run) ?? learned
      if (taken) hold(run, taken)
      if (!shown) return
      if (run.freeze === 0) age += 1
      if (age > COMES + shown.holds + GOES || run.ending) {
        drop()
        return
      }
      const { title } = shown
      title.visible = !!title.text && turns.ask("prize", "find", title.text)
    },
    draw(run: Run, alpha: number) {
      if (!shown) return
      const { thing, rays, title, holds, isRolled } = shown
      const time = age + (run.freeze > 0 ? 0 : alpha)
      const { x, y } = placeOf(run.hero, alpha)
      const come = clamp01(time / COMES)
      // It is pulled up fast, goes a little too far, and settles.
      const up = 1 + 2.2 * (come - 1) ** 3 + 1.2 * (come - 1) ** 2
      const go = clamp01((time - COMES - holds) / GOES) ** 2
      const high = Math.max(LEAST_Y, y - OVER)
      const from = y - HAND
      const bob = Math.sin(time * 0.11) * 4 * come * (1 - go)
      shown.view.position.set(x, mix(mix(from, high, up), from, go) + bob)
      const size = Math.max(0, up) * (1 - go * 0.6)
      // It falls open, a little too far, and is rolled up again on its way down.
      const open = clamp01((time - COMES * 0.5) / UNROLLS)
      const falls = 1 + 2.4 * (open - 1) ** 3 + 1.4 * (open - 1) ** 2
      const tall = mix(ROLLED, 1, Math.max(0, falls) * (1 - go))
      thing.scale.set(size, size * (isRolled ? tall : 1))
      thing.rotation = (1 - come) * -0.9 + Math.sin(time * 0.08) * 0.05
      rays.draw(time, REACH * (0.4 + 0.6 * up), smooth(come) * (1 - go))
      title.alpha = clamp01((time - COMES * 0.6) / 8) * (1 - go)
      title.scale.x = 1 + 0.14 * (1 - clamp01(time / 22)) ** 2
    },
  }
}
