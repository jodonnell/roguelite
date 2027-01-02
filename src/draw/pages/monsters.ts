import { Container, Graphics, Rectangle } from "pixi.js"
import { nameOfMonster } from "@/src/draw/hud/meeting"
import { glassOf } from "@/src/draw/champions/glassOf"
import { createFoeFigure } from "@/src/draw/foes/figure"
import { INK } from "@/src/draw/look"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { isSame, type Monster, monsterRows } from "@/src/session/meeting"
import { crown } from "@/src/sim/champions/crown"
import { foes } from "@/src/sim/foes"
import { parts } from "@/src/sim/parts"
import { createFoe } from "@/src/sim/stepFoes"
import { createHints } from "./keys"
import type { Hands, Page } from "./page"
import { CREAM, fitTo, GOLD, PALE, say } from "./text"

/*
 * All common monsters, each in a window, with its champion beside it. It belongs to the
 * debug page, and is as plain: nobody waits for glass of its own.
 */

const TOP = 84
const ROW = 176
const NAMES = { x: 142, width: 196 }
const LEFT = 262
const CELL = 232
const PANE = { height: 128, gap: 6, arch: 30 }
const WIDE = CELL - 14
/** Within the lead. */
const RIM = 9
/** So many monsters are made in a frame, so that the page comes at once. */
const AT_ONCE = 4
/** The light behind the windows of each area. */
const LIGHTS = ["#6a3a3c", "#35507a", "#70506a", "#3a4488", "#6a5a3a"]

const shapeOf = (g: Graphics, wide: number, inset = 0) => {
  const [left, right] = [inset, wide - inset]
  const bottom = PANE.height - inset
  const shoulder = inset + PANE.arch
  return g
    .moveTo(left, bottom)
    .lineTo(left, shoulder)
    .quadraticCurveTo(left + 4, inset + 6, wide / 2, inset)
    .quadraticCurveTo(right - 4, inset + 6, right, shoulder)
    .lineTo(right, bottom)
    .closePath()
}

const pictureOf = ({ kind, isChampion }: Monster) => {
  const foe = createFoe(kind, 0, 0, 0)
  if (isChampion) crown(foe)
  foe.facing = 1
  const figure = createFoeFigure(glassOf(foe), 0)
  figure.step(foe, false)
  figure.draw(foe, 1)
  return { view: figure.view, edges: figure.edges(true) }
}

type Window = Readonly<{
  monster: Monster
  wide: number
  lead: Graphics
  inside: Container
}>

export const createMonstersPage = (hands: Hands): Page => {
  const { menu, debug } = hands
  const ground = new Graphics()
    .rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT)
    .fill({ color: "#0d0a1c", alpha: 0.97 })
  // What is behind it hears no mouse.
  ground.eventMode = "static"
  const view = new Container()
  view.addChild(
    ground,
    say("Meet a monster", STAGE_WIDTH / 2, 42, { size: 44, isBare: true }),
  )

  const windowFor = (monster: Monster, x: number, y: number, wide: number) => {
    const inside = new Container({
      x: wide / 2,
      y: PANE.height / 2 + 6,
      eventMode: "none",
    })
    const lead = new Graphics()
    const all = new Container({ x, y })
    // No light falls out of its window.
    const within = shapeOf(new Graphics(), wide, 7).fill(INK)
    inside.mask = within
    all.addChild(lead, inside, within)
    all.hitArea = new Rectangle(0, 0, wide, PANE.height + 34)
    all.eventMode = "static"
    all.cursor = "pointer"
    all.on("pointerover", () => menu.pointAtMonster(monster))
    all.on("pointertap", () => {
      menu.pointAtMonster(monster)
      hands.press("confirm")
    })
    view.addChild(all)
    return { monster, wide, lead, inside }
  }

  const labels: { kind: Monster["kind"]; label: ReturnType<typeof say> }[] = []
  const windows = monsterRows.flatMap((row, part): Window[] => {
    const y = TOP + part * ROW
    const name = say(parts[part].name, NAMES.x, y + PANE.height / 2, {
      size: 30,
      color: PALE,
      wrap: NAMES.width,
      isBare: true,
    })
    view.addChild(name)
    const kinds = row.filter(({ isChampion }) => !isChampion)
    return kinds.flatMap((monster, i) => {
      const x = LEFT + i * CELL
      const both = row.filter(({ kind }) => kind === monster.kind)
      const wide = (WIDE + PANE.gap) / both.length - PANE.gap
      const made = both.map((one, n) =>
        windowFor(one, x + n * (wide + PANE.gap), y, wide),
      )
      const { kind } = monster
      const label = say(foes[kind].name, x + WIDE / 2, y + PANE.height + 17, {
        size: 28,
        isBare: true,
      })
      fitTo(label, WIDE)
      label.eventMode = "none"
      labels.push({ kind, label })
      view.addChild(label)
      return made
    })
  })

  const chosen = say("", STAGE_WIDTH / 2, 982, {
    size: 38,
    color: GOLD,
    isBare: true,
  })
  const hints = createHints(STAGE_WIDTH / 2, 1038, 28, (deed) => {
    if (deed === "back" || deed === "confirm") hands.press(deed)
  })
  view.addChild(chosen, hints.view)

  let drawn: Monster | null = null
  const drawWindows = () => {
    const { at } = debug.meeting
    if (drawn === at) return
    drawn = at
    windows.forEach(({ monster, wide, lead }) => {
      const isAt = isSame(monster, at)
      const part = monsterRows.findIndex((row) =>
        row.some((one) => isSame(one, monster)),
      )
      lead.clear()
      shapeOf(lead, wide).fill(isAt ? GOLD : INK)
      if (!isAt)
        shapeOf(lead, wide, 2).stroke({
          color: monster.isChampion ? "#c99a35" : "#6a5a9c",
          width: 3,
        })
      shapeOf(lead, wide, isAt ? 7 : 5).fill(LIGHTS[part])
    })
    for (const { kind, label } of labels)
      label.style.fill = kind === at.kind ? GOLD : CREAM
    chosen.text = nameOfMonster(at)
  }

  /** Those whose monster isn't there yet. */
  let empty = [...windows]
  const fill = () => {
    for (const { monster, wide, inside } of empty.splice(0, AT_ONCE)) {
      const { view: picture, edges } = pictureOf(monster)
      const { left, right, top, bottom } = edges
      const size = Math.min(
        (wide - 2 * RIM) / (right - left),
        (PANE.height - 2 * RIM - 10) / (bottom - top),
      )
      picture.scale.set(size)
      picture.position.set(
        (-(left + right) / 2) * size,
        (-(top + bottom) / 2) * size,
      )
      inside.addChild(picture)
    }
  }

  return {
    view,
    setPlate() {},
    rest(isResting) {
      if (!isResting || empty.length === windows.length) return
      empty = [...windows]
      for (const { inside } of windows)
        for (const child of inside.removeChildren())
          child.destroy({ children: true })
    },
    enter() {},
    draw(_, { shown }) {
      view.alpha = shown
      fill()
      drawWindows()
      const { count } = debug.meeting.next
      hints.draw(
        [
          ["back", "Back"],
          ["look", "Choose"],
          ["confirm", count > 1 ? "Meet three" : "Meet one"],
        ],
        hands.device(),
      )
    },
  }
}
