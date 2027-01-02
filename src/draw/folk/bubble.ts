import {
  CanvasTextMetrics,
  Container,
  Graphics,
  Rectangle,
  type Text,
} from "pixi.js"
import type { Choice, Company } from "@/src/sim/folk/folk"
import { nameOf } from "@/src/sim/folk/tales"
import type { Glass } from "../glass/paintPart"
import { createHalo } from "../glass/halo"
import { createPart } from "../glass/part"
import { createHints, type Deed } from "../pages/keys"
import type { Hands } from "../pages/page"
import { CREAM, GOLD, PALE, ROSE, say } from "../pages/text"
import { createSpring } from "../spring"
import { sizeOfWords, words } from "../words"
import { folkLooks } from "./index"

type Talk = NonNullable<Company["talk"]>
type Place = Readonly<{ x: number; y: number }>

const LEAD = "#120e24"
const PANEL = ["#2a2150", "#33285e", "#231b45"]
const SIZE = 31
const WRAP = 740
const PAD = 34
const CHOICE_HIGH = 58
const CHOICE_PAD = 26
const GAP = 16
/** So many letters come with each step. */
const LETTERS = 2.4
/** It stays so far within the room. */
const MARGIN = 28

/** Where lines have to break, so that they are about as long as each other. */
const broken = (text: Text, said: string): string => {
  const { style } = text
  style.wordWrap = true
  const linesAt = (width: number) => {
    style.wordWrapWidth = width
    return CanvasTextMetrics.measureText(said, style).lines
  }
  const { length } = linesAt(WRAP)
  let width = WRAP
  while (length > 1 && linesAt(width - 16).length === length) width -= 16
  const lines = linesAt(width)
  style.wordWrap = false
  return lines.map((line) => line.trim()).join("\n")
}

/** A pane with corners that were cut by hand, and a paler streak across it. */
const drawPanel = (
  g: Graphics,
  [wide, high]: readonly [number, number],
  tail: number,
  rim: string,
) => {
  const [l, r, t, b] = [-wide / 2, wide / 2, -high, 0]
  const outline = [
    l + 16, t + 3, r - 20, t - 2, r - 2, t + 18, r + 2, b - 16, r - 18, b,
    tail + 26, b, tail + 4, b + 30, tail - 6, b, l + 18, b + 2, l, b - 18,
    l - 3, t + 20,
  ] // prettier-ignore
  g.clear()
  g.poly(outline).fill(PANEL[0])
  const lean = Math.min(80, high * 0.55)
  g.poly([l + 100, t + 4, l + 210, t + 4, l + 210 - lean, b, l + 100 - lean, b])
  g.fill({ color: PANEL[1], alpha: wide > 380 ? 1 : 0 })
  g.poly([r - 60, t + 4, r - 6, t + 14, r - 6, b - 12, r - 60 - lean, b - 1])
  g.fill(PANEL[2])
  g.poly(outline).stroke({ color: LEAD, width: 12, join: "round" })
  g.poly(outline).stroke({ color: rim, width: 3.5, join: "round" })
}

type Pane = Readonly<{ view: Container; wide: number; g: Graphics; word: Text }>

/** What somebody says, over its head, and what can be answered. */
export const createBubble = (hands: Hands) => {
  const panel = new Graphics()
  const tab = new Graphics()
  const name = words("", 0, 0, { size: 25, color: "#1b1533" })
  name.anchor.set(0, 0.5)
  const said = say("", 0, 0, { size: SIZE, isBare: true })
  said.anchor.set(0, 0)
  said.style.align = "left"
  const row = new Container()
  const does = say("", 0, 0, { size: 27, color: PALE, isBare: true })
  const strip = new Graphics()
  const hints = createHints(0, 0, 24)
  const gift = new Container()
  const view = new Container({
    children: [gift, panel, tab, name, said, row, does, strip, hints.view],
    visible: false,
  })
  panel.eventMode = "static"
  panel.cursor = "pointer"
  // Wherever one clicks, the talk goes on.
  panel.hitArea = new Rectangle(-4000, -4000, 8000, 8000)
  panel.on("pointertap", () => {
    // A tap beside the answers doesn't give one.
    if (row.children.length === 0) hands.press("confirm")
  })
  const pop = createSpring(0, { stiffness: 0.24, damping: 0.7 })
  let shown: Talk | null = null
  let line = -1
  let text = ""
  let letters = 0
  let size = [0, 0] as [number, number]
  let panes: Pane[] = []
  let refusals = 0
  let shake = 0
  let drawnFor = ""

  const createPane = ({ word, isShut }: Choice, i: number): Pane => {
    const label = say(word, 0, -1, { size: 29, isBare: true })
    if (isShut) label.alpha = 0.55
    const wide = label.width + CHOICE_PAD * 2
    const g = new Graphics()
    const pane = new Container({ children: [g, label] })
    pane.eventMode = "static"
    pane.cursor = "pointer"
    pane.on("pointerover", () => hands.choose(i))
    pane.on("pointertap", () => {
      hands.choose(i)
      hands.press("confirm")
    })
    return { view: pane, wide, g, word: label }
  }

  const showGift = (glass: Glass | null) => {
    for (const child of gift.removeChildren()) child.destroy({ children: true })
    if (!glass) return
    const halo = createHalo(glass, 46)
    halo.tint = GOLD
    halo.alpha = 0.7
    gift.addChild(halo, createPart(glass).view)
  }

  /** Lays out a line, and what can be answered to it. */
  const lay = (
    talk: Talk,
    who: keyof typeof folkLooks,
    called: string,
    tail: number,
  ) => {
    const { text: whole, mood } = talk.lines[talk.at]
    const isAsked = talk.choices.length > 0 && talk.at === talk.lines.length - 1
    const { colors, keepsake } = folkLooks[who]
    const isGift = mood === "gift"
    for (const { view: old } of panes) old.destroy({ children: true })
    panes = isAsked ? talk.choices.map(createPane) : []
    row.removeChildren()
    if (panes.length > 0) row.addChild(...panes.map((pane) => pane.view))
    showGift(isGift ? keepsake : null)
    said.style.fill = isGift ? GOLD : CREAM
    text = broken(said, whole)
    said.text = text
    const long = panes.reduce((sum, { wide }) => sum + wide + GAP, -GAP)
    let least = 0
    for (const choice of isAsked ? talk.choices : []) {
      does.text = choice.does
      least = Math.max(least, does.width)
    }
    const big = sizeOfWords(SIZE) / SIZE
    name.text = called
    drawHints(talk)
    const heading = name.width + hints.view.width + 40
    const wide = Math.max(said.width, long, least, heading) + PAD * 2
    const answers = isAsked ? CHOICE_HIGH + 26 + 40 * big : 0
    const high = said.height + 38 + 26 + answers
    size = [wide, high]
    const [left, top] = [-wide / 2, -high]
    said.position.set(-said.width / 2, top + 38)
    let x = -long / 2
    for (const pane of panes) {
      pane.view.position.set(
        x + pane.wide / 2,
        top + 38 + said.height + 24 + CHOICE_HIGH / 2,
      )
      x += pane.wide + GAP
    }
    does.position.set(0, -20 - 17 * big)
    drawPanel(panel, size, tail, isGift ? GOLD : colors[0])
    tab.clear()
    const tag = name.width + 34
    tab
      .poly([
        left + 22,
        top - 19,
        left + 18 + tag,
        top - 22,
        left + 24 + tag,
        top + 17,
        left + 18,
        top + 20,
      ]) // prettier-ignore
      .fill(colors[1])
      .stroke({ color: LEAD, width: 6, join: "round" })
    name.position.set(left + 38, top - 2)
    gift.position.set(0, top - 118)
    said.text = ""
  }

  /** Which keys do what now. */
  const drawHints = ({ at, lines, choices, chosen }: Talk) => {
    const isLast = at === lines.length - 1
    const go: readonly (readonly [Deed, string])[] =
      isLast && choices.length > 0
        ? [
            ["choose", "Choose"],
            ["confirm", chosen === 0 ? "Walk on" : "Do it"],
          ]
        : isLast
          ? [["confirm", "All right"]]
          : [
              ["confirm", "Go on"],
              ["back", "Walk on"],
            ]
    hints.draw(go, hands.device())
  }

  const drawPanes = ({ choices, chosen }: Talk, rim: string, now: number) => {
    panes.forEach(({ view: pane, wide, g, word }, i) => {
      const isChosen = i === chosen
      const half = [wide / 2, CHOICE_HIGH / 2]
      g.clear()
        .poly([
          -half[0] + 5,
          -half[1],
          half[0] - 3,
          -half[1] + 3,
          half[0],
          half[1] - 4,
          -half[0],
          half[1],
        ]) // prettier-ignore
        .fill(isChosen ? (choices[i].isShut ? "#54506c" : rim) : "#3d3470")
        .stroke({
          color: isChosen ? "#fff4d6" : LEAD,
          width: isChosen ? 5 : 6,
          join: "round",
        })
      word.style.fill = isChosen && !choices[i].isShut ? "#1b1533" : CREAM
      pane.scale.set(isChosen ? 1.05 + 0.012 * Math.sin(now * 0.12) : 1)
      pane.rotation = isChosen ? Math.sin(shake * 1.9) * shake * 0.006 : 0
    })
  }

  return {
    view,
    /** How far its owner's mouth is open now. */
    mouth: () =>
      shown && letters < text.length
        ? 0.25 + 0.75 * Math.abs(Math.sin(letters * 0.42))
        : 0,
    step({ talk, guests }: Company, now: number) {
      pop.step(talk ? 1 : 0)
      shake = Math.max(0, shake - 1)
      if (!talk) {
        shown = null
        view.visible = pop.now() > 0.05
        view.eventMode = "none"
        return
      }
      view.eventMode = "auto"
      view.visible = true
      const { name: who } = guests[talk.guest]
      if (talk !== shown || talk.at !== line) {
        if (talk !== shown) refusals = 0
        if (shown) pop.kick(0.05)
        shown = talk
        line = talk.at
        letters = 0
        drawnFor = ""
      }
      if (talk.refusals > refusals) shake = 22
      refusals = talk.refusals
      letters += LETTERS
      const [rim] = folkLooks[who].colors
      if (drawnFor) {
        const part = text.slice(0, Math.floor(letters))
        if (said.text !== part) said.text = part
        drawPanes(talk, rim, now)
      }
    },
    /** Puts its tail at this place, but keeps all of it within so much of the room. */
    draw(
      { talk, guests, known }: Company,
      { x, y }: Place,
      [left, right]: readonly [number, number],
      now: number,
    ) {
      const open = Math.max(0, pop.now())
      view.scale.set(0.7 + 0.3 * open)
      view.alpha = Math.min(1, open * 1.4)
      if (!talk) return
      const { name: who } = guests[talk.guest]
      const [rim] = folkLooks[who].colors
      const key = `${sizeOfWords(SIZE)}`
      if (drawnFor !== key) {
        drawnFor = key
        lay(talk, who, nameOf(known, who), 0)
        const half = size[0] / 2 + MARGIN
        const at = Math.max(left + half, Math.min(right - half, x))
        const isGift = talk.lines[talk.at].mood === "gift"
        drawPanel(panel, size, x - at, isGift ? GOLD : rim)
        view.position.set(at, y - 30)
        drawPanes(talk, rim, now)
      }
      gift.y = -size[1] - 118 + 6 * Math.sin(now * 0.05)
      gift.scale.set(Math.max(0, 0.4 + 0.6 * open))
      const choice = panes.length > 0 ? talk.choices[talk.chosen] : null
      does.visible = !!choice
      if (choice) {
        if (does.text !== choice.does) does.text = choice.does
        does.style.fill = shake > 0 ? ROSE : choice.isShut ? "#c8a4b4" : PALE
      }
      drawHints(talk)
      const long = hints.view.width + 26
      const middle = size[0] / 2 - long / 2 - 12
      hints.view.position.set(middle, -size[1] - 2)
      strip
        .clear()
        .roundRect(middle - long / 2, -size[1] - 22, long, 42, 8)
        .fill(LEAD)
    },
  }
}
