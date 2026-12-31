import { Container, Graphics } from "pixi.js"
import { champions } from "@/src/sim/champions"
import { partLeftOf } from "@/src/sim/champions/crown"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { createPart } from "../glass/part"
import { INK } from "../look"
import { hangSign } from "../signs"
import { STAGE_WIDTH } from "../stage"
import { words } from "../words"
import { coronet, DARK_GOLD, GOLD } from "./dress"
import { createPrize } from "./prize"

type Plate = Readonly<{
  view: Container
  step: (run: Run) => void
  draw: () => void
}>

const WIDTH = 460
const HEIGHT = 20
const PANES = 10
/** It lies on the wall over the room, and comes down from above it. */
const Y = 40
/** So much of it is over that, and under it. */
const ABOVE = 40
const BELOW = 56
const HIDDEN_Y = -70
const COMES_BY = 0.14
/** How fast the pale part of the bar follows, so that a loss is seen. */
const FOLLOW = 0.06
/** It is still there for a moment when its champion has fallen. */
const STAYS_STEPS = 70

const emblem = coronet(44, 34, 3, "#c86aff")

/** The name of the champion in this room, and how much of it is left. */
export const createPlate = (): Plate => {
  const bar = new Graphics()
  const lead = new Graphics()
  const name = words("", 14, -4, { size: 30, color: "#fff2c0", hasEdge: true })
  const crown = createPart(emblem).view
  crown.scale.set(0.8)
  /** What it leaves, beside the bar, for as long as it is there to be won. */
  const prize = new Container()
  prize.position.set(WIDTH / 2 + 24, 30)
  const view = new Container({ children: [bar, lead, crown, name, prize] })
  view.position.set(STAGE_WIDTH / 2, HIDDEN_Y)
  view.visible = false
  /** The panes of the bar, held in lead. */
  for (let i = 1; i < PANES; i += 1) {
    const x = (i / PANES - 0.5) * WIDTH
    lead.moveTo(x, 20).lineTo(x, 20 + HEIGHT)
  }
  lead.stroke({ color: INK, width: 3 })
  lead
    .roundRect(-WIDTH / 2 - 3, 17, WIDTH + 6, HEIGHT + 6, 4)
    .stroke({ color: DARK_GOLD, width: 3 })

  let shown: Foe | null = null
  let shownIn: Run | null = null
  let at = -1
  let left = 1
  let before = 1
  let sinceFall = 0

  return {
    view,
    step(run) {
      hangSign("champion", null)
      const lord = run.rooms[run.at].foes.find(({ reign }) => reign)
      if (run !== shownIn || run.at !== at) {
        shown = null
        view.y = HIDDEN_Y
      }
      shownIn = run
      at = run.at
      if (
        lord &&
        lord !== shown &&
        lord.kind === shown?.kind &&
        sinceFall === 0
      ) {
        // The second of two goes on under the same name.
        shown = lord
      } else if (lord && lord !== shown) {
        name.text = champions[lord.kind]?.name ?? ""
        crown.position.set(-name.width / 2 - 14, 12)
        before = partLeftOf(run, lord)
        for (const old of prize.removeChildren()) old.destroy()
        const row = createPrize(run, lord)
        row.scale.set(0.85)
        row.x = row.width / 2
        prize.addChild(row)
      }
      prize.visible = !!lord
      shown = lord ?? shown
      if (!shown) return
      sinceFall = lord ? 0 : sinceFall + 1
      left = lord ? partLeftOf(run, lord) : 0
      before = Math.max(left, before + (left - before) * FOLLOW)
      const to = sinceFall > STAYS_STEPS ? HIDDEN_Y : Y
      view.y += (to - view.y) * COMES_BY
      if (sinceFall > STAYS_STEPS * 2) shown = null
      if (sinceFall > STAYS_STEPS) return
      // Where it will be, also while it still comes down.
      hangSign("champion", {
        left: STAGE_WIDTH / 2 - WIDTH / 2,
        right: STAGE_WIDTH / 2 + WIDTH / 2,
        top: Y - ABOVE,
        bottom: Y + BELOW,
      })
    },
    draw() {
      view.visible = !!shown
      if (!shown) return
      const from = -WIDTH / 2
      bar.clear()
      bar.roundRect(from - 6, 14, WIDTH + 12, HEIGHT + 12, 6).fill(INK)
      bar.rect(from, 20, WIDTH, HEIGHT).fill("#3f3550")
      bar.rect(from, 20, WIDTH * before, HEIGHT).fill("#fff6dc")
      bar.rect(from, 20, WIDTH * Math.max(0, left), HEIGHT).fill(GOLD)
      bar.rect(from, 21, WIDTH * Math.max(0, left), 5).fill("#fff0a8")
    },
  }
}
