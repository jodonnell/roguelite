import { Container } from "pixi.js"
import { disc } from "../foes/pieces"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { isDart } from "@/src/sim/spells/paperDart"
import type { QuirkLook } from "./look"

/** A great key, seen from its side: its stem goes to the left from 0, 0. */
const stem: Glass = [
  {
    points: [0, -7, -30, -6, -30, 6, 0, 7],
    colors: ["#c98a2e", "#e39a35"],
    isSharp: true,
    outer: 4,
    light: 1,
    cut: (x) => (x < -15 ? 0 : 1),
  },
]
const HOLE = "#241a3c"
const loops: Glass = [
  {
    points: [
      0, -7, -13, -14, -17, -32, -10, -48, 0, -53, 10, -48, 17, -32, 13, -14, 7,
      0, 13, 14, 17, 32, 10, 48, 0, 53, -10, 48, -17, 32, -13, 14, -7, 0,
    ],
    colors: ["#ffcf4a", "#ffbf38"],
    outer: 5,
    light: 1.2,
    cut: (_, y) => Math.floor((y + 53) / 26),
  },
  disc(0, -31, 7, 10, HOLE, { outer: 3, light: 0.4 }),
  disc(0, 31, 7, 10, HOLE, { outer: 3, light: 0.4 }),
]
const SIZE = 1.1

export const clockwork: QuirkLook = ({ shout, burst, ring }) => {
  const shaft = createPart(stem).view
  const bow = createPart(loops).view
  bow.x = -34
  const behind = new Container({ children: [shaft, bow] })
  let turn = 0
  let speed = 0
  let sinceWound = 1000

  return {
    behind,
    step({ odd, hero, events, freeze }) {
      const back = { x: hero.x - hero.facing * 52, y: hero.y - 70 }
      for (const { type } of events) {
        if (type === "ranDown") {
          shout(
            "tick… tock… tk.",
            { x: hero.x, y: hero.y - 180 },
            { size: 30, color: "#ffe08a" },
          )
          burst(back, {
            count: 5,
            colors: ["#ffcf4a", "#c98a2e"],
            speed: 4,
            size: 18,
          })
        }
        if (type === "foeHit" || type === "propHit") {
          sinceWound = 0
          ring(back, 58, ["#ffcf4a", "#fff2b8"])
        }
      }
      if (freeze > 0) return
      sinceWound += 1
      const wound = odd.wound ?? 1
      // A blow winds it backwards, and then it runs down again.
      const wanted = sinceWound < 12 ? -0.65 : 0.02 + wound * 0.17
      speed += ((wound === 0 ? 0 : wanted) - speed) * 0.3
      turn += speed
    },
    draw(run, alpha, { back }) {
      const { hero, odd } = run
      behind.visible = !isDart(run)
      behind.position.set(back.x, back.y)
      behind.rotation =
        back.turn + ((odd.wound ?? 1) === 0 ? hero.facing * -0.35 : 0)
      behind.scale.set(SIZE * hero.facing, SIZE)
      // Its loops are wide, narrow, and wide again as it goes round.
      const wide = Math.cos(turn + speed * alpha)
      bow.scale.y = Math.abs(wide) < 0.2 ? 0.2 : wide
    },
  }
}
