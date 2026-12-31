import { createHints } from "./pages/keys"
import type { Hands } from "./pages/page"
import { Container, Graphics } from "pixi.js"
import { atHand } from "@/src/sim/atHand"
import { heroes } from "@/src/sim/heroes"
import type { Stand } from "@/src/sim/stands"
import type { Run } from "@/src/sim/state"
import { weapons } from "@/src/sim/weapons"
import { clamp01 } from "./between"
import { createCalm } from "./calm"
import { sizeOfRoom } from "./camera"
import { createPart, preloadGlass } from "./glass/part"
import { alongLines } from "./glass/brush"
import type { Glass } from "./glass/paintPart"
import { heroLooks } from "./heroes"
import { weaponLooks } from "./weapons"
import { createLinger, turns } from "./turns"
import { textIn, words } from "./words"

/*
 * The weapons that stand in a room. A found one stands with its tip up. What somebody
 * has left there has its tip in the ground, and says whose it was if that one fell.
 */

type StandsView = Readonly<{
  view: Container
  draw: (run: Run, alpha: number) => void
}>

/** It is drawn as large as in a hero's hand. */
const SCALE = 0.72
/** How deep it is in the ground, behind the heap around it. */
const SUNK = 10
/** To whoever stays so near, it says what it is and does. */
const READ_WITHIN = 200
const COMES_BY = 0.2
const WORDS_FROM_EDGE = 300
/** Its words are over the head of whoever stands in front of it, hat and all. */
const TALLEST_HERO = 195
const GLOW = "#ffe9a8"
/** What was just left there is read only when the other one is in the hand. */
const TAKEN_STEPS = 74
const READ_STEPS = 16

/** Broken panes and earth, where something was driven in. Its foot is at 0, 0. */
const heap: Glass = [
  {
    points: [-44, 4, -30, -9, -20, -5, -9, -17, 6, -9, 18, -15, 30, -5, 44, 4],
    colors: ["#c88a3c", "#6a4cb0", "#2a8f9c"],
    isSharp: true,
    cut: alongLines([-20, -20, -10, 6], [14, -20, 6, 6]),
    painted: { round: 10 },
  },
]

const lookOf = ({ weapon, of }: Stand, { heir: { hero } }: Run) => {
  if (weapon) return { ...weapons[weapon], ...weaponLooks[weapon], isUp: !of }
  const own = heroLooks[hero]
  const { weapon: glass, weaponLength: length } = own.armed ?? own
  return { ...heroes[hero].weapon, glass, length, isUp: false }
}

const createStand = (stand: Stand, run: Run) => {
  const { name, blurb, glass, length, isUp } = lookOf(stand, run)
  const tail = Math.min(
    ...glass.flatMap(({ points }) => points.filter((_, i) => i % 2 === 0)),
  )
  const picture = createPart(glass).view
  picture.scale.set(SCALE)
  picture.rotation = isUp ? -Math.PI / 2 : Math.PI / 2
  const high = (length - tail) * SCALE
  picture.y = isUp ? tail * SCALE + SUNK : SUNK - length * SCALE
  const glow = new Graphics()
  for (const part of [1, 0.75, 0.5]) {
    glow
      .ellipse(0, -high / 2, 74 * part, (high / 2 + 46) * part)
      .fill({ color: GLOW, alpha: 0.1 })
  }
  const whole = stand.of ? `${stand.of}'s ${name}` : name
  const title = words(whole, 0, 0, {
    size: 34,
    color: "#fff3cf",
    hasEdge: true,
  })
  const line = words(blurb, 0, 42, {
    size: 25,
    color: "#ffffff",
    wrap: 560,
    hasEdge: true,
  })
  line.anchor.set(0.5, 0)
  line.y = 22
  const hints = createHints(0, line.y + line.height + 26, 25)
  const key = hints.view
  const { width: wide } = sizeOfRoom(run.rooms[run.at].grid)
  const text = new Container({ children: [title, line, key] })
  text.position.set(
    Math.max(WORDS_FROM_EDGE, Math.min(wide - WORDS_FROM_EDGE, stand.x)),
    Math.max(40, stand.y - Math.max(high, TALLEST_HERO) - key.y - 30),
  )
  const thing = new Container({
    children: [glow, picture, createPart(heap).view],
  })
  thing.position.set(stand.x, stand.y)
  const view = new Container({ children: [thing, text] })
  text.alpha = 0
  return {
    view,
    glow,
    key,
    hints,
    text,
    x: stand.x,
    weapon: stand.weapon,
  }
}
type Shown = ReturnType<typeof createStand>

export const createStandsView = (hands: Hands): StandsView => {
  preloadGlass([heap])
  const view = new Container()
  const calmOf = createCalm()
  const lingers = createLinger()
  let shown: Shown[] = []
  /** The step in which one was taken here. */
  let takenAt = -Infinity
  let seen: Readonly<{ run: Run; at: number }> | null = null

  const isShown = (run: Run) => {
    const { stands } = run.rooms[run.at]
    return (
      seen?.run === run &&
      seen.at === run.at &&
      stands.length === shown.length &&
      stands.every(({ weapon }, i) => weapon === shown[i].weapon)
    )
  }
  const show = (run: Run) => {
    const isHere = seen?.run === run && seen.at === run.at
    const isSwap = isHere && run.rooms[run.at].stands.length === shown.length
    takenAt = isSwap ? run.step : -Infinity
    for (const one of shown) one.view.destroy({ children: true })
    shown = run.rooms[run.at].stands.map((stand) => createStand(stand, run))
    for (const one of shown) view.addChild(one.view)
    seen = { run, at: run.at }
  }

  return {
    view,
    draw(run, alpha) {
      if (!isShown(run)) show(run)
      const { hero, step, at } = run
      const { opens, stand: near } = atHand(run)
      const since = step + alpha - takenAt - TAKEN_STEPS
      const calm = calmOf(run, alpha) * clamp01(since / READ_STEPS)
      const aways = shown.map(({ x }, i) =>
        Math.hypot(hero.x - x, hero.y - run.rooms[at].stands[i].y),
      )
      // Where two are near, only one is read, or their words would run together.
      const first = aways.indexOf(Math.min(READ_WITHIN, ...aways))
      const mayRead = lingers(shown[first], step) && calm > 0
      shown.forEach(({ glow, key, hints, text }, i) => {
        hints.draw([["take", "Take it"]], hands.device())
        const isRead =
          i === first && mayRead && turns.ask("stand", "find", textIn(text))
        glow.alpha = 0.75 + Math.sin((step + alpha) * 0.07) * 0.25
        // It is there only where up takes it, and not something that is nearer.
        const takes = !opens && near === run.rooms[at].stands[i]
        key.alpha += (Number(takes) - key.alpha) * COMES_BY
        text.alpha += ((isRead ? calm : 0) - text.alpha) * COMES_BY
      })
    },
  }
}
