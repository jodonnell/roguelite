import { Container, Graphics, type PointData } from "pixi.js"
import type { Ringer } from "@/src/sim/ringers"
import { LANDS } from "@/src/sim/fellows/relief"
import { firstNameOf, type FellowsEvent } from "@/src/sim/fellows/fellows"
import type { Run } from "@/src/sim/state"
import { placeOf } from "../between"
import type { Corner } from "../hud/clear"
import { createKeyWords } from "../keyWords"
import { INK } from "../look"
import { createPlateOf } from "../lucky/plate"
import type { Hands } from "../pages/page"
import { drawHero } from "../hero"
import { say } from "../pages/text"
import { createRiders, SIZE } from "./riders"
import { createRope } from "./rope"
import { fellowsLine } from "./lines"

/*
 * The family in the castle, where that is tried out: who sits there, who rides on the
 * hero, who comes down the rope, what they say, and a row of faces that tells who of them
 * is where. In the plain game none of it is ever seen.
 */

const GOLD = "#e8a02e"
const MINT = "#7ad0b0"
/** What matters more isn't cut off by what matters less. */
const WEIGHT: Readonly<Record<FellowsEvent["what"], number>> = {
  pulls: 0,
  lands: 0,
  strikes: 1,
  climbs: 3,
  thrown: 2,
  left: 3,
  calls: 3,
  waves: 3,
  asks: 4,
  home: 4,
}
/** A warning is said again only after so many steps. */
const WARNS_EVERY = 300
/** The key of the rope is told at first, and when it is needed. */
const TELLS_FOR = 560
const TELLS_AFTER = 50

const FACE = { wide: 78, high: 92, apart: 92 }

/** A small pane with the face of one of them, and a word below it. */
const createFace = (ringer: Ringer) => {
  const pane = new Graphics()
  const { wide, high } = FACE
  const outline = [
    -wide / 2,
    14,
    0,
    -6,
    wide / 2,
    14,
    wide / 2,
    high,
    -wide / 2,
    high,
  ]
  // Only its upper half is seen, as that tells who it is.
  const portrait = drawHero(ringer.hero)
  const hole = new Graphics().poly(outline).fill("#ffffff")
  portrait.mask = hole
  const rim = new Graphics()
  const name = say(firstNameOf(ringer), 0, FACE.high + 13, { size: 21 })
  const view = new Container({ children: [pane, portrait, hole, rim, name] })
  let lit: boolean | null = null
  return {
    view,
    draw(isLit: boolean, step: number) {
      const bob = isLit ? Math.abs(Math.sin(step * 0.1)) * 3 : 0
      portrait.y = high + 24 - bob
      if (lit === isLit) return
      lit = isLit
      pane
        .clear()
        .poly(outline)
        .fill({ color: isLit ? "#6a4a9c" : "#2e2458", alpha: 0.92 })
      rim
        .clear()
        .poly(outline)
        .stroke({ color: INK, width: 9, join: "round" })
        .stroke({
          color: isLit ? "#ffd45e" : "#5a5490",
          width: 3.5,
          join: "round",
        })
      portrait.tint = isLit ? 0xffffff : 0x8f8ac0
      name.alpha = isLit ? 1 : 0.75
    },
  }
}

const createFaces = () => {
  const view = new Container()
  const head = say("", 0, -24, { size: 22 })
  head.anchor.set(0, 0.5)
  const row = new Container()
  view.addChild(head, row)
  let shown = ""
  let faces: ReturnType<typeof createFace>[] = []
  return {
    view,
    draw(run: Run) {
      const { fellows } = run
      const isCarry = fellows?.name === "piggyback"
      const all = fellows
        ? isCarry
          ? fellows.sitters.map(({ ringer, mood }) => ({
              ringer,
              isLit: mood === "rides",
            }))
          : fellows.ready.map((ringer, i) => ({ ringer, isLit: i === 0 }))
        : []
      view.visible = all.length > 0
      if (!fellows || all.length === 0) return
      const key = all.map(({ ringer }) => ringer.name).join()
      if (key !== shown) {
        shown = key
        for (const old of row.removeChildren()) old.destroy({ children: true })
        faces = all.map(({ ringer }, i) => {
          const face = createFace(ringer)
          face.view.x = FACE.wide / 2 + i * FACE.apart
          row.addChild(face.view)
          return face
        })
      }
      const sits = all.filter(({ isLit }) => !isLit).length
      head.text = isCarry
        ? sits > 0
          ? "Still in the castle"
          : "All on your back: take them home"
        : "At home, by the rope"
      all.forEach(({ isLit }, i) => faces[i].draw(isLit, run.step))
    },
  }
}

type Said = { plate: ReturnType<typeof createPlateOf>; event: FellowsEvent }

export const createFellowsView = (hands: Hands) => {
  const riders = createRiders()
  const rope = createRope()
  const faces = createFaces()
  faces.view.position.set(44, 236)
  const words = new Container()
  const key = createKeyWords(hands)
  const front = new Container({ children: [words, key.view] })
  let said: Said | null = null
  let counts = new Map<string, number>()
  let shown: Run["ringer"]["name"] | null = null
  let warnedAt = -WARNS_EVERY
  let hasPulled = false

  const speak = (event: FellowsEvent, step: number) => {
    const isWarning = event.what === "strikes"
    if (isWarning && (!event.isWarning || step - warnedAt < WARNS_EVERY)) return
    const { what, who } = event
    const name = `${what} ${what === "strikes" ? "" : who.name}`
    const count = counts.get(name) ?? 0
    const text = fellowsLine(event, count)
    if (!text) return
    if (said && !said.plate.isOver()) {
      if (WEIGHT[said.event.what] > WEIGHT[what]) return
      if (WEIGHT[said.event.what] === WEIGHT[what] && said.event !== event) {
        // The first of several who fall speaks for all.
        if (what === "thrown") return
      }
    }
    counts.set(name, count + 1)
    if (isWarning) warnedAt = step
    said?.plate.view.destroy({ children: true })
    const color = what === "calls" || what === "asks" ? GOLD : MINT
    said = { plate: createPlateOf(text, color, 30), event }
    words.addChild(said.plate.view)
  }

  /** Where the one is who speaks. */
  const mouthOf = (
    run: Run,
    { who, what }: FellowsEvent,
    alpha: number,
  ): PointData => {
    const { fellows, hero } = run
    const sitter = fellows?.sitters.find(
      ({ ringer }) => ringer.name === who.name,
    )
    if (sitter?.room === run.at) {
      const { x, y } = placeOf(sitter.hero, alpha)
      return { x, y: y - sitter.hero.height * SIZE - 26 }
    }
    const { x, y } = placeOf(hero, alpha)
    if (what === "waves" && fellows?.coming) {
      const up = Math.max(0, fellows.coming.steps - LANDS) * 3.2
      return { x, y: y - 250 - up }
    }
    return { x, y: y - 210 }
  }

  return {
    /** Behind the hero, so that its own blows are seen best. */
    riders: riders.view,
    rope: rope.view,
    front,
    faces: faces.view,
    step(run: Run) {
      const { fellows } = run
      riders.step(run)
      if (!fellows) return
      if (run.step <= 1 && shown !== run.ringer.name) {
        shown = run.ringer.name
        counts = new Map()
        warnedAt = -WARNS_EVERY
        hasPulled = false
      }
      for (const event of run.events) {
        if (event.type !== "fellows") continue
        if (event.what === "pulls") {
          hasPulled = true
          said?.plate.hush()
        }
        speak(event, run.step)
      }
      if (said) {
        if (run.freeze === 0) said.plate.step()
        if (said.plate.isOver()) {
          said.plate.view.destroy({ children: true })
          said = null
        }
      }
      const [next] = fellows.ready
      const isTold =
        fellows.name === "relief" &&
        !!next &&
        !fellows.coming &&
        !run.ending &&
        !run.homeward.ride &&
        (!said || said.event.what === "asks") &&
        ((!hasPulled && run.step > TELLS_AFTER && run.step < TELLS_FOR) ||
          fellows.hasAsked ||
          fellows.pulled > 6)
      key.step(
        run,
        isTold
          ? {
              key: `Hold: ${firstNameOf(next)} takes your place`,
              more: "You go home. Whoever falls is gone for good.",
              by: run.hero,
              over: 340,
            }
          : null,
      )
    },
    draw(run: Run, alpha: number, seen: Corner) {
      const { fellows } = run
      front.visible = !!fellows
      faces.draw(run)
      riders.draw(run, alpha)
      rope.draw(run, alpha)
      if (said) said.plate.place(mouthOf(run, said.event, alpha), seen)
    },
  }
}
