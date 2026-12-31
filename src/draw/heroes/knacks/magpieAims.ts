import { middleOf } from "@/src/sim/body"
import { Container, Graphics } from "pixi.js"
import { inReach, type MagpieKnack } from "@/src/sim/heroes/knacks/magpie"
import type { Run } from "@/src/sim/state"
import { type TrinketName, trinketOf } from "@/src/sim/trinkets"
import { SPILL_STEPS } from "@/src/sim/trinkets/spill"
import { placeOf } from "../../between"
import { INK } from "../../look"

/** A trinket of any kind, of which one is seen. */
type AnyTrinket = Readonly<{
  view: Container
  show: (name: TrinketName | undefined) => void
}>

const GOLD = "#ffcf4a"
/** It begins to flicker so many steps before it breaks. */
const FLICKERS = 60
const JUMP_STEPS = 13

/**
 * What the next press of the knack would take: it peeps out over whoever has it, between
 * two halves of a beak. So one can choose whom to rob, and for what.
 */
export const createWanted = (picture: AnyTrinket) => {
  const beak = new Graphics()
  const view = new Container({ children: [beak, picture.view], visible: false })
  let wanted: ReturnType<typeof inReach> = null
  /** Over the feather that marks a foe, if one stands there. */
  let above = 0
  let grown = 0
  picture.view.scale.set(0.62)
  return {
    view,
    step(run: Run, state: MagpieKnack) {
      const { hero } = run
      const isBusy = hero.move === "knack" || hero.move === "hurt"
      const next = isBusy || run.ending ? null : inReach(state, run)
      if (next !== wanted) grown = 0
      wanted = next
      const isMarked = !!next && "mood" in next && next.id in state.marks
      above += ((isMarked ? 72 : 0) - above) * 0.3
      grown += (1 - grown) * 0.3
    },
    draw(run: Run, alpha: number) {
      view.visible = wanted !== null
      if (!wanted) return
      const isFoe = "mood" in wanted
      const { x, y } = placeOf(wanted, alpha)
      const over = isFoe ? wanted.height + 38 + above : wanted.height / 2
      view.position.set(x, y - over)
      // What a shot is, one sees already.
      picture.show("mood" in wanted ? trinketOf(wanted.kind) : undefined)
      const far = (isFoe ? 25 : wanted.width / 2 + 12) + (1 - grown) * 26
      const snap = Math.sin(run.step * 0.13) * 2
      beak.clear()
      for (const side of [-1, 1]) {
        const at = (far + snap) * side
        beak
          .poly([
            at + side * 9,
            -17,
            at + side * 13,
            0,
            at + side * 9,
            17,
            at - side * 3,
            11,
            at + side * 4,
            0,
            at - side * 3,
            -11,
          ])
          .fill(GOLD)
          .stroke({ color: INK, width: 4.5, join: "round", alignment: 0 })
      }
    },
  }
}

/** Loot that a hit has knocked out of the collar, and that can still be saved. */
export const createSpilled = (create: () => AnyTrinket) => {
  const view = new Container()
  const pictures = Array.from({ length: 6 }, create)
  for (const one of pictures) view.addChild(one.view)
  return {
    view,
    draw({ spilled }: MagpieKnack, alpha: number) {
      pictures.forEach((picture, i) => {
        const one = spilled[i]
        picture.show(one?.trinket)
        if (!one) return
        const { x, y } = placeOf(one, alpha)
        const left = SPILL_STEPS - one.age
        const isLying = one.vy === 0
        picture.view.position.set(x, y - 20)
        picture.view.scale.set(0.8)
        picture.view.rotation = isLying ? 0 : (one.age + alpha) * 0.22
        // Faster and faster, until it is gone.
        const isOff = left < FLICKERS && left % 10 < 4
        picture.view.alpha = isOff ? 0.25 : 1
      })
    },
  }
}

/** The string between the thief and its loot, and the way that it was just taken. */
export const drawString = (
  g: Graphics,
  run: Run,
  { jump, thrown }: MagpieKnack,
  alpha: number,
) => {
  const { hero } = run
  const at = placeOf(hero, alpha)
  const hand = { x: at.x, y: at.y - hero.height / 2 }
  const draw = (to: Readonly<{ x: number; y: number }>, wide: number) => {
    for (const [width, color] of [
      [wide + 4, INK],
      [wide, GOLD],
    ] as const) {
      g.moveTo(hand.x, hand.y)
        .lineTo(to.x, to.y)
        .stroke({ color, width, cap: "round" })
    }
  }
  if (run.finds.has.includes("otherEnd")) {
    for (const one of thrown) {
      const { x, y } = placeOf(one, alpha)
      draw({ x, y: y - one.height / 2 }, 3)
    }
  }
  if (!jump || jump.steps >= JUMP_STEPS) return
  // What is left of it is wound in after the thief.
  const part = 1 - (jump.steps + alpha) / JUMP_STEPS
  const { x, y } = middleOf(hero)
  const [across, down] = [(jump.x - x) * part, (jump.y - y) * part]
  const long = Math.hypot(across, down) || 1
  const wide = 34 * part
  const aside = { x: (-down / long) * wide, y: (across / long) * wide }
  g.poly([
    hand.x + aside.x,
    hand.y + aside.y,
    hand.x + across,
    hand.y + down,
    hand.x - aside.x,
    hand.y - aside.y,
  ])
    .fill({ color: "#5a9ae0", alpha: 0.75 })
    .stroke({ color: INK, width: 5, join: "round" })
  draw({ x: hand.x + across, y: hand.y + down }, 4 * part)
}
