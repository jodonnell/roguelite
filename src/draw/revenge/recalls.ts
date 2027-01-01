import { Container, Graphics } from "pixi.js"
import type { HeroName } from "@/src/sim/heroes"
import type { Revenge } from "@/src/sim/revenge/revenge"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { smooth } from "../between"
import { INK } from "../look"
import { createPlate } from "../moments/lordSays"
import { createPortrait } from "../pages/portrait"
import { STAGE_WIDTH } from "../stage"
import { turns } from "../turns"
import { whenSized, words } from "../words"
import { comesLine, pleasedLine, triumphLine } from "./lines"
import { lordName } from "./names"

/*
 * A lord that has felled somebody of the family says so, across its window, in place of
 * its name: with the picture of the dead ringer, and what it did to it in large letters.
 * These jump as it winds up for the very same. If that is dodged, the picture is back in
 * color over the hero. If not, the lord is pleased with itself.
 */

const GOLD = "#ffd45a"
const Y = 236
/** So soon after the hero has come in, for it to be read before anything moves. */
const FROM = 16
const COMES = 12
const GOES = 10
/** As the wind-up begins, its name jumps up for so long, and by so much. */
const KICK = { steps: 22, big: 0.34 }

const PANE = { width: 160, height: 206 }
const GAP = 40
/** How far the glass behind it reaches over it. */
const PAD = { x: 34, y: 20 }

const TRIUMPH = { steps: 96, comes: 9, goes: 18, over: 74, rises: 34 }
const PLEASED = { from: 12, until: 100, goes: 14, over: 96 }

const LIT = ["#f2a63a", "#ffc85a", "#e8892e", "#ffd980"]
const DIM = ["#4a3f92", "#574ba6", "#3f3684", "#64579c"]
/** From the sill up the one side, over the arch, and down the other. */
const OUTLINE = (() => {
  const [half, high] = [PANE.width / 2, PANE.height]
  const arch = Array.from({ length: 9 }, (_, i) => {
    const turn = Math.PI * (1 - i / 8)
    const y = -high + half * 0.62 * (1 - Math.sin(turn))
    return [Math.cos(turn) * half, y] as const
  })
  return [[0, 0], [-half, 0], [-half, -high * 0.4], ...arch] as const
})().concat([
  [PANE.width / 2, -PANE.height * 0.4],
  [PANE.width / 2, 0],
])

/** A small window with its glass cut around whoever stands in it. */
const createPicture = (hero: HeroName, isBright: boolean) => {
  const { width, height } = PANE
  const colors = isBright ? LIT : DIM
  const middle = [0, -height * 0.46] as const
  const pane = new Graphics()
  OUTLINE.forEach((from, i) => {
    const to = OUTLINE[(i + 1) % OUTLINE.length]
    pane
      .poly([...middle, ...from, ...to])
      .fill(colors[i % colors.length])
      .stroke({ color: INK, width: 4, join: "round" })
  })
  pane
    .poly(OUTLINE.flat())
    .stroke({ color: INK, width: 14, join: "round" })
    .stroke({ color: isBright ? "#fff0b0" : "#9a8fd8", width: 5 })
  const portrait = createPortrait(hero, {
    // What it holds may reach out of its window.
    width: width + 70,
    height: height - 30,
    scale: 1.3,
  })
  portrait.view.y = -10
  // Long gone: a shade among the glass.
  if (!isBright) portrait.view.tint = "#b9b2ee"
  return {
    view: new Container({ children: [pane, portrait.view] }),
    fit: portrait.fit,
  }
}

const createRecall = (revenge: Revenge, ringer: string) => {
  const { says, deed } = comesLine(revenge, ringer)
  const picture = createPicture(revenge.victim.hero, false)
  const glass = new Graphics()
  const line = words(`“${says}`, 0, -62, {
    size: 50,
    color: "#fff2d0",
    hasEdge: true,
  })
  const name = words(`${deed}”`, 0, 14, {
    size: 96,
    color: GOLD,
    hasEdge: true,
  })
  const who = words(`– ${lordName(revenge.victim.by)}`, 0, 88, {
    size: 34,
    color: "#cfc4f4",
    hasEdge: true,
  })
  const view = new Container({
    children: [glass, picture.view, line, name, who],
  })
  picture.view.y = PANE.height / 2
  const lay = () => {
    const wide = Math.max(line.width, name.width, who.width)
    const left = -(PANE.width + GAP + wide) / 2
    picture.view.x = left + PANE.width / 2
    for (const text of [line, name, who])
      text.x = left + PANE.width + GAP + wide / 2
    const [x, y] = [left - PAD.x, -PANE.height / 2 - PAD.y]
    glass
      .clear()
      .poly([x, y + 12, x + 16, y, -x, y + 7, -x - 10, -y, x + 9, -y - 5])
      .fill({ color: "#1b0f3c", alpha: 0.86 })
      .stroke({ color: INK, width: 11, join: "round" })
      .stroke({ color: "#e8a02e", width: 4, join: "round" })
  }
  for (const text of [line, name, who]) whenSized(text, lay)
  return { view, name, text: `${says} ${deed}`, fit: picture.fit }
}

const createTriumph = (revenge: Revenge) => {
  const text = triumphLine(revenge)
  const picture = createPicture(revenge.victim.hero, true)
  picture.view.scale.set(0.72)
  const line = words(text, 0, 30, { size: 64, color: GOLD, hasEdge: true })
  return {
    view: new Container({ children: [picture.view, line] }),
    text,
    fit: picture.fit,
  }
}

/** So far from both walls that all of it is seen. */
const inside = ({ rooms, at }: Run, x: number, half: number) =>
  Math.max(half, Math.min(rooms[at].grid[0].length * CELL - half, x))

/** What is said now: each is there once, and then no more. */
const told = (run: Run) =>
  run.events.flatMap((event) => (event.type === "revenge" ? event.what : []))

export const createRecallsView = () => {
  const behind = new Container()
  const front = new Container()
  let shown: Run | null = null
  let at = -1
  let steps = 0
  let recall: ReturnType<typeof createRecall> | null = null
  let kicked = 0
  let light = 0
  let triumph: ReturnType<typeof createTriumph> | null = null
  let pleased: { view: Container; text: string } | null = null
  let since = 0
  let place = { x: 0, y: 0 }

  const clear = () => {
    for (const view of [behind, front])
      for (const child of view.removeChildren())
        child.destroy({ children: true })
    recall = null
    triumph = null
    pleased = null
    light = 0
    kicked = 0
  }

  const stepRecall = (run: Run, { state, foe, hasStruck }: Revenge) => {
    if (!recall) return
    const lord = run.rooms[run.at].foes.find(({ id }) => id === foe)
    const isOn =
      steps >= FROM &&
      !run.ending &&
      !hasStruck &&
      (state === "waits" || (state === "comes" && lord?.mood === "windup"))
    light = Math.max(0, Math.min(1, light + (isOn ? 1 / COMES : -1 / GOES)))
    const isSaid = light > 0 && turns.ask("revenge", "danger", recall.text)
    recall.view.visible = isSaid
    if (state === "comes") kicked += 1
    const part = Math.min(1, kicked / KICK.steps)
    const jump = Math.sin(part * Math.PI) * (1 - part * 0.4)
    recall.name.scale.set(1 + KICK.big * jump)
    recall.name.tint = jump > 0.3 ? "#fffbe0" : "#ffffff"
    recall.view.alpha = smooth(light)
  }

  const stepTriumph = () => {
    if (!triumph) return
    const { steps: all, comes, goes, over, rises } = TRIUMPH
    const isSaid = since < all && turns.ask("revenge", "danger", triumph.text)
    triumph.view.visible = isSaid
    const come = Math.min(1, since / comes)
    triumph.view.alpha = Math.min(1, (all - since) / goes)
    triumph.view.scale.set(1 + 0.45 * Math.sin(come * Math.PI))
    triumph.view.position.set(
      place.x,
      place.y - over - rises * smooth(since / all),
    )
  }

  const stepPleased = (run: Run, { foe }: Revenge) => {
    if (!pleased) return
    const lord = run.rooms[run.at].foes.find(({ id }) => id === foe)
    const { from, until, goes, over } = PLEASED
    const go = Math.min(1, (until + goes - since) / goes)
    pleased.view.visible =
      !!lord &&
      !run.ending &&
      since >= from &&
      go > 0 &&
      turns.ask("revenge", "danger", pleased.text)
    if (!lord) return
    pleased.view.alpha = go
    const x = inside(run, lord.x, 420)
    pleased.view.position.set(x, Math.max(190, lord.y - lord.height - over))
  }

  return {
    behind,
    front,
    step(run: Run) {
      if (run !== shown || run.at !== at) {
        clear()
        steps = 0
      }
      shown = run
      at = run.at
      steps += 1
      const { revenge, ringer, hero } = run
      if (!revenge) return
      if (!recall && revenge.state === "waits") {
        recall = createRecall(revenge, ringer.name)
        behind.addChild(recall.view)
        recall.view.visible = false
      }
      const [what] = told(run).filter((one) => one !== "comes")
      since += 1
      if (what === "avenged") {
        since = 0
        place = { x: inside(run, hero.x, 190), y: hero.y - hero.height }
        triumph = createTriumph(revenge)
        front.addChild(triumph.view)
      }
      if (what === "pleased") {
        since = 0
        const text = pleasedLine(revenge, ringer.name)
        pleased = { text, view: createPlate({ says: text, size: 54 }, 0) }
        front.addChild(pleased.view)
      }
      stepRecall(run, revenge)
      stepTriumph()
      stepPleased(run, revenge)
    },
    /** What is behind the fighters stays in its place, from wherever the world is seen. */
    draw(world: Container) {
      behind.position.set(
        (STAGE_WIDTH / 2 - world.x) / world.scale.x,
        (Y - world.y) / world.scale.y,
      )
      behind.scale.set(1 / world.scale.x)
      recall?.fit()
      triumph?.fit()
    },
  }
}

/** Whether a lord still speaks of somebody: then it says nothing of what is new. */
export const isRecalling = ({ revenge }: Run): boolean =>
  revenge?.state === "waits" || revenge?.state === "comes"
