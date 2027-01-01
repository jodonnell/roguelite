import { Container, Graphics, type PointData } from "pixi.js"
import type { HeroName } from "@/src/sim/heroes"
import { type Lucky, luckyHere } from "@/src/sim/lucky/lucky"
import type { Run } from "@/src/sim/state"
import { mix, placeOf, smooth } from "../between"
import { createPart } from "../glass/part"
import type { Corner } from "../hud/clear"
import { KEEPSAKES } from "../hunter/keepsakes"
import { turns } from "../turns"
import { lineOf, tenderLine } from "./lines"
import { createPlateOf } from "./plate"
import { createPointer } from "./pointer"
import { headOf, leanOf } from "./pose"

/*
 * The lucky one, over the foe that it is: the hats of those that it felled, what it
 * says, and how the hats come home.
 */

/** One sits on the other so much higher, and each is smaller than the one below. */
const STACK = 46
const SMALLER = 0.88
/** Over the eyes, when it has slipped. */
const SLIPS = 34
/** At the hip of the hero, where it stays for the rest of the run. */
const CARRIED = { size: 0.44, apart: 19, turn: -0.42, aside: 30, down: 22 }
/** The hats fly to the hero for so long, and then it has something to say to them. */
const FLIES = 56
const SPEAKS_AFTER = 74
const OVER_HERO = 150
const GOLD = "#e8a02e"
const MINT = "#7ad0b0"

const createHats = () => {
  const view = new Container()
  let worn: readonly { hero: HeroName }[] = []
  return {
    view,
    wear(hats: readonly { hero: HeroName }[]) {
      if (worn === hats) return
      worn = hats
      for (const old of view.removeChildren()) old.destroy({ children: true })
      for (const { hero } of hats)
        view.addChild(createPart(KEEPSAKES[hero]).view)
    },
  }
}

type Plate = ReturnType<typeof createPlateOf>

export const createLuckyView = () => {
  const over = createHats()
  const carried = createHats()
  /** Drops of sweat, as it has no breath left. */
  const sweat = new Graphics()
  /** The gold that it has on it shines a little, so that it is found in the dark. */
  const shine = new Graphics()
  for (let r = 16; r <= 176; r += 8)
    shine.circle(0, 0, r).fill({ color: "#ffb640", alpha: 0.011 })
  shine.blendMode = "add"
  const head = new Container({ children: [shine, over.view, sweat] })
  const pointer = createPointer()
  const words = new Container()
  const said = new Container({ children: [pointer.view, words] })
  let plate: { plate: Plate; at: PointData | null } | null = null
  let slip = 0
  let wasSlip = 0
  /** Where the hats were when it was beaten. */
  let lost: PointData = { x: 0, y: 0 }

  const say = (text: string, lead: string, at: PointData | null) => {
    plate?.plate.view.destroy({ children: true })
    const next = createPlateOf(text, lead)
    words.addChild(next.view)
    plate = { plate: next, at }
  }

  const drawHats = (lucky: Lucky, alpha: number) => {
    const { foe, mood } = lucky
    over.wear(lucky.hats)
    const { x, y } = placeOf(foe, alpha)
    const { turn, wide, tall } = leanOf(lucky, alpha)
    const { x: aside, up, size } = headOf(foe.kind)
    const sunk = mix(wasSlip, slip, alpha)
    const top = up * tall - sunk * SLIPS
    const off = aside * foe.facing * wide
    head.position.set(
      x + off * Math.cos(turn) + top * Math.sin(turn),
      y - top * Math.cos(turn) + off * Math.sin(turn),
    )
    head.rotation = turn
    shine.y = up * 0.45
    const time = lucky.steps + alpha
    const isRunning = mood === "flees"
    // They lag behind in a jump, and hop at each step.
    const flies = mood === "gasps" ? Math.max(0, 1 - Math.abs(time - 9) / 9) : 0
    const falls = isRunning ? Math.max(0, foe.y - foe.wasY) : 0
    const hop = isRunning ? Math.abs(Math.sin(time * 0.42)) * 5 : 0
    over.view.children.forEach((hat, i) => {
      const scale = size * SMALLER ** i
      hat.scale.set(scale * foe.facing, scale)
      const lifts = flies * 46 + Math.min(30, falls * 1.6) + hop
      hat.position.set(0, -i * STACK * size - lifts * (1 + i * 0.6))
      const sway = isRunning ? 0.1 : 0.04
      hat.rotation =
        Math.sin(time * (isRunning ? 0.42 : 0.07) - i * 0.9) * sway * (i + 1) -
        sunk * 0.16 * foe.facing
    })
    sweat.clear()
    if (mood !== "pants" && !(isRunning && lucky.waitSteps === 0)) return
    for (let i = 0; i < 3; i += 1) {
      const part = (((time / 26 + i / 3) % 1) + 1) % 1
      const way = i % 2 ? 1 : -1
      const at = { x: way * (34 + part * 30), y: 16 - Math.sin(part * 3) * 26 }
      sweat
        .poly([
          at.x,
          at.y - 9,
          at.x + 5,
          at.y + 2,
          at.x,
          at.y + 7,
          at.x - 5,
          at.y + 2,
        ])
        .fill({ color: "#bff0ff", alpha: 1 - part })
    }
  }

  const drawCarried = (
    run: Run,
    lucky: Lucky,
    alpha: number,
    back: PointData,
  ) => {
    carried.wear(lucky.hats)
    const { facing } = run.hero
    const came = smooth((lucky.steps + alpha) / FLIES)
    const { size, apart, turn, aside, down } = CARRIED
    carried.view.children.forEach((hat, i) => {
      const home = {
        x: back.x - facing * aside,
        y: back.y + down - i * apart,
      }
      const bow = Math.sin(came * Math.PI) * -170
      hat.position.set(
        mix(lost.x, home.x, came),
        mix(lost.y, home.y, came) + bow,
      )
      const big = mix(headOf(lucky.foe.kind).size, size, came)
      hat.scale.set(big * facing, big)
      const sway = Math.sin((run.step + alpha) * 0.12) * 0.05
      const spin = came < 1 ? came * Math.PI * 2 : 0
      hat.rotation = (turn + sway) * facing * came + spin
    })
  }

  return {
    /** Over the foes, before the hero. */
    head,
    carried: carried.view,
    said,
    step(run: Run) {
      const { lucky } = run
      wasSlip = slip
      if (!lucky) return
      slip = mix(slip, lucky.blindSteps > 0 ? 1 : 0, 0.3)
      for (const event of run.events) {
        if (event.type === "room" && plate) plate.plate.hush()
        if (event.type !== "lucky") continue
        const { what, pick, x, y } = event
        if (what === "beaten") {
          lost = { x, y: y - lucky.foe.height / 2 }
          plate?.plate.hush()
          continue
        }
        say(
          lineOf(what, pick, lucky),
          GOLD,
          what === "shouts" ? { x, y: y - 90 } : null,
        )
      }
      if (
        lucky.mood === "beaten" &&
        lucky.steps === SPEAKS_AFTER &&
        !run.ending
      )
        say(tenderLine(lucky.random, lucky), MINT, null)
      if (!plate) return
      if (run.freeze === 0) plate.plate.step()
      // Nothing covers a warning.
      if (lucky.foe.mood === "windup" && lucky.mood === "fights")
        plate.plate.hush()
      plate.plate.view.visible = turns.ask("lucky", "danger", plate.plate.says)
      if (!plate.plate.isOver()) return
      plate.plate.view.destroy({ children: true })
      plate = null
    },
    draw(run: Run, alpha: number, back: PointData, seen: Corner) {
      const { lucky } = run
      const here = luckyHere(run)
      head.visible = !!here
      if (here) drawHats(here, alpha)
      // What it says points at it already.
      pointer.draw(run, alpha, seen, !!plate)
      const isBack = lucky?.mood === "beaten"
      carried.view.visible = isBack
      if (isBack) drawCarried(run, lucky, alpha, back)
      if (!plate || !lucky) return
      const hero = placeOf(run.hero, alpha)
      const ofHat = {
        x: head.x,
        y: head.y - 70 - (lucky.hats.length - 1) * STACK * 0.8,
      }
      const at =
        plate.at ?? (isBack ? { x: hero.x, y: hero.y - OVER_HERO } : ofHat)
      plate.plate.place(at, seen)
    },
  }
}
