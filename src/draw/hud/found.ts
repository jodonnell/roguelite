import { Container, Graphics } from "pixi.js"
import { heroes } from "@/src/sim/heroes"
import { isOfWeapon, type Print } from "@/src/sim/gear/arms"
import { PRICES } from "@/src/sim/gear/wardrobe"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import { weaponOf } from "@/src/sim/weapons/rack"
import { clamp01 } from "../between"
import { printOf } from "../gear/blueprint"
import { BLUES, TIER_COLORS } from "../gear/colors"
import { nameOfPrint, tellPrint } from "../gear/tells"
import { createPart } from "../glass/part"
import { INK } from "../look"
import { CREAM, fitTo, GOLD, say, SEA } from "../pages/text"
import { STAGE_WIDTH } from "../size"
import { textIn } from "../words"
import { turns } from "../turns"

/*
 * What was just found, on a plate at the top of the picture: its name, what it does, and
 * what to do with it. Nobody has to press anything. It waits for the end of a fight.
 */

const SIZE = { width: 800, height: 196 }
const TOP = 34
const WORDS = { left: 196, wide: SIZE.width - 226 }
const STAYS = 6 * STEPS_PER_SECOND
const COMES = 0.35 * STEPS_PER_SECOND

/** What it is good for, and what becomes of it. */
const tellsOf = (print: Print) => {
  const gold = PRICES[print.tier].toLocaleString("en")
  const hero = isOfWeapon(print) && weaponOf(print.weapon).hero
  const whose = hero ? `the ${heroes[hero].name} has` : "all of you have"
  return [
    `Bring it home: for ${gold} gold, ${whose} it for good`,
    "If you die, it is lost",
  ]
}

const createPlate = (run: Run, item: Print) => {
  const { width, height } = SIZE
  const ground = new Graphics()
    .roundRect(0, 0, width, height, 18)
    .fill(INK)
    .roundRect(7, 7, width - 14, height - 14, 13)
    .fill(TIER_COLORS[item.tier][2])
    .roundRect(13, 13, width - 26, height - 26, 9)
    .fill("#1b2a66")
    .rect(WORDS.left - 20, 13, 5, height - 26)
    .fill(INK)
  const picture = createPart(printOf(item)).view
  picture.scale.set(0.78)
  picture.position.set(92, height / 2)
  const line = (text: string, y: number, size: number, color: string) => {
    const made = say(text, WORDS.left, y, { size, color, isBare: true })
    made.anchor.set(0, 0.5)
    return fitTo(made, WORDS.wide)
  }
  const [brings, loses] = tellsOf(item)
  return new Container({
    children: [
      ground,
      picture,
      line(nameOfPrint(item), 44, 42, BLUES[1]),
      line(tellPrint(run, item), 88, 30, SEA),
      line(brings, 126, 26, CREAM),
      line(loses, 158, 26, GOLD),
    ],
  })
}

export const createFoundPlate = () => {
  const view = new Container({ x: (STAGE_WIDTH - SIZE.width) / 2 })
  let shownFor: Run["ringer"] | null = null
  let waiting: Print[] = []
  let plate: Container | null = null
  let text = ""
  let age = 0

  const drop = () => {
    plate?.destroy({ children: true })
    plate = null
  }

  return {
    view,
    step(run: Run) {
      if (shownFor !== run.ringer || run.ending) {
        shownFor = run.ringer
        waiting = []
        drop()
      }
      for (const event of run.events) {
        if (event.type === "printTaken") waiting.push(event)
      }
      const [next] = waiting
      if (!plate && next) {
        plate = createPlate(run, next)
        plate.visible = false
        view.addChild(plate)
        text = textIn(plate)
        age = 0
      }
      if (!plate) return
      const isOver = age >= STAYS - COMES
      // Whatever matters more has it go.
      if (isOver || turns.ask("blueprint", "find", text)) age += 1
      else if (age > 0) age = STAYS - COMES
      if (age < STAYS) return
      drop()
      waiting = waiting.slice(1)
    },
    draw() {
      if (!plate) return
      const part = clamp01(Math.min(age, STAYS - age) / COMES)
      plate.visible = age > 0
      plate.alpha = part
      plate.y = TOP - 70 * (1 - part) ** 2
    },
  }
}
