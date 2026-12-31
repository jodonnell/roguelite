import { Container } from "pixi.js"
import { cutGlass } from "@/src/draw/furniture/cutGlass"
import { createPart } from "@/src/draw/glass/part"
import { heroes, type HeroName } from "@/src/sim/heroes"

/*
 * What a hero is like at a glance: how much it takes, how fast it is, and how hard
 * it hits, with a sign and up to five panes for each.
 */

const MOST = 5
/** From the frailest and the slowest that there is to those with all panes. */
const HEALTH = { from: 20, each: 35 }
const SPEED = { from: 5.5, each: 1.4 }

const panesOf = (much: number, { from, each }: typeof HEALTH) =>
  Math.max(1, Math.min(MOST, Math.round((much - from) / each)))

/** What its best blow does, as no single stat tells it. */
const STRENGTH: Readonly<Record<HeroName, number>> = {
  angler: 3,
  beekeeper: 2,
  bellguard: 3,
  doorward: 4,
  foxglove: 4,
  grandmother: 3,
  magpie: 1,
  miller: 5,
  warhorse: 4,
}
/** What it does most of the time, where that isn't walking. */
const GALLOPS: Partial<Readonly<Record<HeroName, number>>> = { warhorse: 14 }

const COLORS = {
  health: ["#6fe0a0", "#8cf0b4", "#54cc8c"],
  speed: ["#7cd4ff", "#a4e4ff", "#5cc0f4"],
  strength: ["#ffc94a", "#ffe08a", "#ffb52e"],
}
type Sign = keyof typeof COLORS

/** A heart, a run of arrows and a hammer, each about 40 wide around 0, 0. */
const SIGNS: Readonly<Record<Sign, readonly (readonly number[])[]>> = {
  health: [
    [
      0, -9, -6, -16, -14, -17, -20, -10, -19, -1, -10, 9, 0, 18, 10, 9, 19, -1,
      20, -10, 14, -17, 6, -16,
    ],
  ],
  speed: [-20, -6, 8].map((x) => [
    x,
    -15,
    x + 7,
    -15,
    x + 15,
    0,
    x + 7,
    15,
    x,
    15,
    x + 6,
    0,
  ]),
  strength: [
    [-18, -17, 16, -17, 20, -10, 18, 1, -18, 1, -20, -8],
    [-6, 1, 6, 1, 7, 20, -7, 20],
  ],
}

const signOf = (sign: Sign) =>
  cutGlass((cut) => {
    SIGNS[sign].forEach((points, i) =>
      cut([...points], { colors: [COLORS[sign][i]], light: 1.2, lead: 4 }),
    )
  })
const paneOf = (colors: string[], light: number) =>
  cutGlass((cut) =>
    cut([-7, 14, -4, -14, 9, -14, 6, 14], { colors, light, lead: 3.4 }),
  )
const EMPTY = paneOf(["#3a3270"], 0.5)
const GLASS = {
  health: { sign: signOf("health"), pane: paneOf(COLORS.health, 1.15) },
  speed: { sign: signOf("speed"), pane: paneOf(COLORS.speed, 1.15) },
  strength: { sign: signOf("strength"), pane: paneOf(COLORS.strength, 1.15) },
}

const APART = 158
const PANES_FROM = 36
const PANE_APART = 18

export const createGauges = (name: HeroName): Container => {
  const { health, speed } = heroes[name].stats
  const all: [Sign, number][] = [
    ["health", panesOf(health, HEALTH)],
    ["speed", panesOf(GALLOPS[name] ?? speed, SPEED)],
    ["strength", STRENGTH[name]],
  ]
  const view = new Container()
  all.forEach(([what, count], i) => {
    const { sign, pane } = GLASS[what]
    const panes = Array.from({ length: MOST }, (_, n) => {
      const { view: one } = createPart(n < count ? pane : EMPTY)
      one.x = PANES_FROM + n * PANE_APART
      return one
    })
    const row = new Container({ children: [createPart(sign).view, ...panes] })
    row.x = (i - 1) * APART - (PANES_FROM + (MOST - 1) * PANE_APART) / 2
    view.addChild(row)
  })
  return view
}
