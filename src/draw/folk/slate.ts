import { holdersOf } from "@/src/sim/hunter/hunter"
import { Container, Graphics } from "pixi.js"
import { type Standing, standingOf } from "@/src/sim/folk/eft"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { drawCoin, GOLD, say } from "../pages/text"
import { createSpring } from "../spring"
import { STAGE_WIDTH } from "../stage"

const WIDE = 330
const HIGH = 92
const Y = 34
const AWAY_Y = -130
/** How long it is still there after the bet is settled. */
const STAYS = 150
const WORDS = { unhurt: "Not a scratch", quick: "Quick" }

/** The bet with Eft, on a slate at the top of the picture. A fight has it go away. */
export const createSlate = () => {
  const board = new Graphics()
  board
    .poly([4, 0, WIDE - 6, 4, WIDE, HIGH - 6, 0, HIGH])
    .fill("#2c3a44")
    .stroke({ color: "#120e24", width: 14, join: "round" })
    .stroke({ color: "#b8804a", width: 7, join: "round" })
  const sand = new Graphics()
  const what = say("", 26, 31, { size: 29 })
  what.anchor.set(0, 0.5)
  const pays = say("", WIDE - 24, 32, { size: 30, color: GOLD })
  pays.anchor.set(1, 0.5)
  const coin = new Graphics()
  drawCoin(coin, WIDE - 24 - 58, 32, 13)
  const state = say("", 26, 66, { size: 22, color: "#a8d8d0" })
  state.anchor.set(0, 0.5)
  const stamp = say("", WIDE / 2, HIGH / 2, { size: 50 })
  stamp.rotation = -0.12
  const view = new Container({
    children: [board, sand, what, pays, coin, state, stamp],
    x: STAGE_WIDTH / 2 - WIDE / 2,
    y: AWAY_Y,
  })
  const y = createSpring(AWAY_Y, { stiffness: 0.12, damping: 0.72 })
  const press = createSpring(0, { stiffness: 0.25, damping: 0.62 })
  let last: Standing | null = null
  let settled = Infinity

  const drawSand = ({ bet, left }: Standing, isOn: boolean) => {
    sand.clear()
    if (bet !== "quick" || !isOn) return
    const wide = WIDE - 52
    sand.roundRect(26, 60, wide, 14, 5).fill("#17202a")
    const color = left < 0.25 ? "#ff9a4a" : "#ffd98a"
    sand.roundRect(26, 60, Math.max(4, wide * left), 14, 5).fill(color)
  }

  return {
    view,
    step({ folk, rooms, at }: Run) {
      const eft = folk.guests.find(({ name }) => name === "eft")
      const standing = eft ? standingOf(eft) : null
      if (standing) {
        if (!last) stamp.text = ""
        last = standing
        settled = Infinity
        what.text = WORDS[standing.bet]
        pays.text = String(standing.pays)
        const isOn = standing.room !== null
        const isThere = standing.room === at || holdersOf(rooms[at]).length > 0
        state.text = isOn
          ? standing.bet === "unhurt"
            ? "This is the room."
            : ""
          : "The next room with enemies"
        drawSand(standing, isOn && isThere)
      } else if (last) {
        last = null
        settled = 0
        const hasWon = eft?.did === "won"
        stamp.text = hasWon ? "Won!" : "Lost"
        stamp.style.fill = hasWon ? GOLD : "#c8c4e0"
        press.set(1.2)
      }
      settled += 1
      const isShown = (last !== null || settled < STAYS) && isWon(rooms[at])
      const isStamped = settled < Infinity
      for (const one of [what, pays, coin, state, sand]) {
        one.alpha = isStamped ? 0.25 : 1
      }
      stamp.visible = isStamped
      stamp.scale.set(1 + press.step(0))
      view.y = y.step(isShown && !folk.talk ? Y : AWAY_Y)
      view.visible = view.y > AWAY_Y + 4
    },
  }
}
