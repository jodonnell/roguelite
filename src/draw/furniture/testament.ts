import { Container, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import { BATH, CARPET, CAT } from "@/src/sim/foes/notarantulaThings"
import {
  type Clause,
  type Heir,
  notaryIn,
  NOTHING,
  SHEET,
  SLOTS,
  type Thing,
  type ThingName,
  willOf,
} from "@/src/sim/foes/notarantulaWill"
import type { Run } from "@/src/sim/state"
import { mix } from "../between"
import {
  bow,
  catGlass,
  heroSeal,
  ladySeal,
  sheet,
  shawl,
  thingGlass,
} from "../foes/notarantulaThings"
import { createHalo } from "../glass/halo"
import { createPart } from "../glass/part"
import { drawHero } from "../hero"
import type { FurnitureLook } from "./figure"

const clamp = (part: number) => Math.max(0, Math.min(1, part))

const DANGER = "#ff3a1e"
/** What comes to her is good news for both. */
const GIFT = "#ffd25a"
const SILK = "#e8dcff"
const TURNS = 13
const DROPS = 26
const UNROLLS = 16
const FACE = 22

const colorOf = (heir: Heir) => (heir === "hero" ? DANGER : GIFT)
/** How large the picture of each is on a page, and where. */
const PICTURES: Readonly<Record<ThingName, readonly [number, number]>> = {
  bath: [0.62, 2],
  carpet: [0.78, -44],
  silver: [0.92, -2],
  cat: [1, 2],
  tea: [1.15, -14],
}

/** One of the places for a page, with whatever hangs there now. */
const createSheet = (slot: number, run: Run) => {
  const [x, floor] = [SLOTS[slot], 16 * CELL]
  const y = floor - SHEET.over - SHEET.height / 2
  const halo = createHalo(sheet)
  const pictures = Object.fromEntries(
    Object.entries(thingGlass).map(([name, glass]) => {
      const { view } = createPart(glass)
      const [size, at] = PICTURES[name as ThingName]
      view.scale.set(size)
      view.position.set(0, at)
      return [name, view]
    }),
  )
  const face = drawHero(run.ringer.hero, {}, null)
  face.scale.set(0.5)
  face.position.set(0, 48)
  const round = new Graphics().circle(0, 0, FACE).fill("#ffffff")
  const inside = new Container({ children: [face, round] })
  inside.mask = round
  const seals = {
    hero: new Container({ children: [createPart(heroSeal).view, inside] }),
    lord: createPart(ladySeal).view,
  }
  for (const seal of Object.values(seals)) {
    seal.position.set(0, 66)
    seal.scale.set(1.16)
  }
  const page = new Container({
    children: [
      halo,
      createPart(sheet).view,
      ...Object.values(pictures),
      ...Object.values(seals),
    ],
  })
  const view = new Container({ children: [page] })
  view.visible = false
  let heir: Heir = "hero"
  let turned = Infinity
  let dropped = 0
  let isGone = true
  return {
    view,
    step(clause: Clause | undefined, age: number) {
      turned += 1
      if (!clause || clause.state === "done") {
        dropped += 1
        return
      }
      if (age <= 1) turned = Infinity
      else if (!isGone && clause.heir !== heir) turned = 0
      heir = clause.heir
      isGone = false
      dropped = 0
    },
    draw(
      clause: Clause | undefined,
      {
        age,
        time,
        isSpent,
      }: Readonly<{ age: number; time: number; isSpent: boolean }>,
      alpha: number,
    ) {
      const isOver = !clause || clause.state === "done"
      const fallen = isOver ? dropped + alpha : 0
      view.visible = !isGone && fallen < DROPS
      if (!view.visible) return
      if (isOver) {
        const part = fallen / DROPS
        view.position.set(x + Math.sin(part * 5) * 26, y + part * part * 190)
        view.rotation = Math.sin(part * 4) * 0.5
        view.alpha = 1 - part * part
        halo.alpha = 0
        if (part > 0.96) isGone = true
        return
      }
      view.alpha = 1
      const isRead = clause.state === "read"
      const beat = 0.5 + 0.5 * Math.sin(time * 0.3)
      view.position.set(x, y + Math.sin(time / 31 + slot * 2) * 3)
      view.rotation =
        Math.sin(time / 27 + slot) * 0.014 +
        (isRead ? Math.sin(time * 0.9) * 0.01 : 0)
      const open = clamp((age + alpha - slot * 5) / UNROLLS)
      const turn = turned + alpha
      const flip = turn < TURNS ? Math.cos((turn / TURNS) * Math.PI * 2) : 1
      const swell = (isRead ? 1.05 + beat * 0.02 : 1) * (0.1 + 0.9 * open)
      page.scale.set((0.35 + 0.65 * Math.abs(flip)) * swell, swell)
      page.skew.y = turn < TURNS ? Math.sin((turn / TURNS) * Math.PI) * 0.2 : 0
      halo.tint = colorOf(clause.heir)
      halo.alpha = isRead ? 0.65 + beat * 0.35 : 0
      // Only what may still be turned over is as bright as it can be.
      const light = isRead || !isSpent ? 255 : 178
      page.tint = (light << 16) | (light << 8) | light
      for (const [name, picture] of Object.entries(pictures)) {
        picture.visible = name === clause.thing
      }
      seals.hero.visible = clause.heir === "hero"
      seals.lord.visible = clause.heir === "lord"
      // The wax of the others is dry by now.
      const size = turn < TURNS ? 1.16 + (1 - turn / TURNS) * 0.5 : 1.16
      seals[clause.heir].scale.set(size)
    },
  }
}
type SheetFigure = ReturnType<typeof createSheet>

/** One of all that she can leave to somebody. */
const createThing = (name: ThingName) => {
  const looks =
    name === "cat"
      ? catGlass
      : name === "carpet"
        ? { it: thingGlass.carpet, shawl }
        : { it: thingGlass[name] }
  const shown = Object.entries(looks).map(([look, glass]) => {
    const halo = createHalo(glass)
    const view = new Container({ children: [halo, createPart(glass).view] })
    return { look, halo, view }
  })
  const view = new Container({ children: shown.map((one) => one.view) })
  const wear = (now: string, heir: Heir, glow: number) => {
    for (const { look, halo, view: one } of shown) {
      one.visible = look === now
      halo.tint = colorOf(heir)
      halo.alpha = glow
    }
  }
  return {
    view,
    draw(thing: Thing, time: number, alpha: number) {
      const { phase, steps, way, heir, leaps } = thing
      const x = mix(thing.wasX, thing.x, alpha)
      const y = mix(thing.wasY, thing.y, alpha)
      const age = steps + alpha
      const isWarning = phase === "warns"
      const beat = 0.5 + 0.5 * Math.sin(time * 0.35)
      const glow = isWarning ? 0.5 + beat * 0.5 : phase === "comes" ? 0.9 : 0
      view.visible = true
      view.alpha = 1
      view.rotation = 0
      view.scale.set(1)
      view.position.set(x, y)
      let look = "it"
      if (name === "bath") {
        if (isWarning) view.rotation = Math.sin(time * 0.3) * 0.05
        if (phase === "lies") {
          // It is as surprised as anyone.
          const rocks = Math.max(0, 1 - age / 34)
          view.rotation = Math.sin(age * 0.5) * 0.1 * rocks
          view.alpha = clamp((96 - age) / 14)
        }
        if (phase === "back") view.rotation = Math.sin(age * 0.7) * 0.06
        if (phase === "held") {
          view.position.set(x + 20, y + 56)
          view.rotation = Math.PI + Math.sin(time / 13) * 0.07
          view.position.y -= BATH.height
          view.scale.set(0.84)
        }
      }
      if (name === "carpet") {
        const turned = isWarning ? Math.sin(time * 0.8) * 0.06 : x / 56
        view.position.y = y - CARPET.size / 2
        view.rotation = turned
        if (phase === "held") {
          look = "shawl"
          view.rotation = 0
          view.position.set(x + 2, y - 88)
          view.scale.set(1 + Math.sin(time / 13) * 0.02)
        }
      }
      if (name === "silver") {
        view.scale.set(isWarning ? 0.7 + 0.3 * clamp(age / 12) : 1)
        view.rotation = Math.sin(time * 0.5) * (isWarning ? 0.12 : 0.3)
        if (phase === "comes" && heir === "hero") view.alpha = 0.4
        if (phase === "held") {
          view.position.set(x + 62, y + 190)
          view.rotation = 0.3 + Math.sin(time / 13) * 0.07
        }
      }
      if (name === "cat") {
        const isUp = y < 16 * CELL - 4 && phase === "comes"
        look = isUp ? "leaps" : isWarning || phase === "comes" ? "crouches" : "sits" // prettier-ignore
        view.scale.x = way
        if (isUp) view.rotation = (thing.y - thing.wasY) * 0.02 * way
        if (look === "crouches") {
          const sinks = clamp(age / 24)
          view.scale.y = 1 - sinks * 0.14
          view.position.x += Math.sin(age * 1.1) * sinks * 2.5
        }
        if (phase === "lies") view.alpha = clamp((40 - age) / 10)
        if (phase === "held") {
          view.scale.set(0.92)
          view.position.set(x + 30, y + 146)
        }
        void leaps
      }
      if (name === "tea") view.position.y += 20
      wear(look, heir, glow)
    },
  }
}
type ThingFigure = ReturnType<typeof createThing>

/** Where something will come down or roll along, which is where nobody should be. */
const drawMarks = (
  marks: Graphics,
  thing: Thing,
  time: number,
  hall: number,
) => {
  const { name, phase, heir, toX, way, x, steps } = thing
  const floor = 16 * CELL - 4
  const color = colorOf(heir)
  const near = clamp(steps / 12) * (0.72 + 0.28 * Math.sin(time * 0.35))
  const spotAt = (at: number, half: number, alpha = near) =>
    marks
      .ellipse(at, floor, half, 13)
      .fill({
        color: heir === "hero" ? "#8a1420" : "#8a5a14",
        alpha: 0.55 * alpha,
      })
      .stroke({ color, width: 6, alpha })
  const isWarning = phase === "warns"
  if (name === "bath" && (isWarning || phase === "comes") && heir === "hero") {
    const half = BATH.width / 2
    spotAt(x, half)
    for (const side of [-1, 1]) {
      marks
        .moveTo(x + side * half, floor)
        .lineTo(x + side * half, floor - 66)
        .stroke({ color, width: 6, alpha: near * 0.7, cap: "round" })
    }
  }
  if (name === "carpet" && isWarning) {
    // Arrows along the floor, one after the other.
    for (let i = 0; i < 9; i += 1) {
      const at = x + way * (110 + i * 120)
      if (at < CELL * 1.5 || at > hall - CELL * 1.5) break
      const lit = 0.25 + 0.75 * Math.max(0, Math.cos(time * 0.24 - i * 0.8))
      marks
        .moveTo(at - way * 14, floor - 15)
        .lineTo(at + way * 8, floor - 2)
        .moveTo(at - way * 14, floor + 11)
        .lineTo(at + way * 8, floor - 2)
        .stroke({
          color,
          width: 7,
          alpha: lit * clamp(steps / 12),
          cap: "round",
        })
    }
  }
  if (name === "silver" && isWarning && heir === "hero") {
    for (const aside of [-330, -165, 0, 165, 330]) spotAt(toX + aside, 22)
  }
  const isToLeap =
    name === "cat" &&
    heir === "hero" &&
    (isWarning || (phase === "comes" && thing.y >= 16 * CELL - 1 && steps < 30))
  if (isToLeap) spotAt(toX, CAT.width / 2)
}

/** One of the free leaves of the family tree behind her: see `familyTree.ts`. */
const LEAF = { x: 1178, y: 604, size: 1.3 }
/** So long after she is gone, she is found to be on it. */
const JOINS = 72
const LANDS = 16

/** Threads from the roof, by which the pages hang, and her ribbon. */
const drawSilk = (silk: Graphics, page: readonly Clause[], age: number) => {
  const top = 16 * CELL - SHEET.over - SHEET.height
  for (const { slot, state } of page) {
    if (state === "done") continue
    const open = clamp((age - slot * 5) / 8)
    for (const side of [-1, 1]) {
      const x = SLOTS[slot] + side * (SHEET.width / 2 - 10)
      silk
        .moveTo(x + side * 34, CELL)
        .quadraticCurveTo(
          x + side * 8,
          CELL + (top - CELL) * 0.5,
          x,
          CELL + (top + 10 - CELL) * open,
        )
        .stroke({ color: SILK, width: 2.6, alpha: 0.62 })
    }
  }
}

const THINGS = Object.keys(thingGlass) as ThingName[]

/** The pages that hang in the hall of the Notarantula, and all that comes out of them. */
export const testament: FurnitureLook = {
  glasses: [
    sheet,
    heroSeal,
    ladySeal,
    shawl,
    bow,
    ...Object.values(thingGlass),
    ...Object.values(catGlass),
  ],
  create(_, run) {
    const silk = new Graphics()
    const ribbon = createPart(bow).view
    const sheets: SheetFigure[] = SLOTS.map((__, slot) =>
      createSheet(slot, run),
    )
    const member = createPart(ladySeal).view
    member.position.set(LEAF.x, LEAF.y)
    const marks = new Graphics()
    const things = Object.fromEntries(
      THINGS.map((name) => [name, createThing(name)]),
    ) as Record<ThingName, ThingFigure>
    const view = new Container({
      children: [member, silk, ...sheets.map((one) => one.view), ribbon, marks],
    })
    const front = new Container({
      children: THINGS.map((name) => things[name].view),
    })
    const hall = run.rooms[run.at].grid[0].length * CELL
    let time = 0
    let shines: readonly Thing[] = []
    /** Since when she is gone, if she was there at all. */
    let isMet = false
    let over = 0
    return {
      view,
      front,
      trembling: [],
      step(now) {
        time += 1
        const foe = notaryIn(now)
        isMet ||= !!foe
        if (isMet && !foe) over += 1
        const { page, age } = foe ? willOf(foe) : NOTHING
        sheets.forEach((one, slot) =>
          one.step(
            page.find((clause) => clause.slot === slot),
            age,
          ),
        )
      },
      draw(now, alpha) {
        const foe = notaryIn(now)
        const { page, things: here, age, isSpent } = foe ? willOf(foe) : NOTHING
        shines = here
        const at = time + alpha
        sheets.forEach((one, slot) =>
          one.draw(
            page.find((clause) => clause.slot === slot),
            { age, time: at, isSpent },
            alpha,
          ),
        )
        silk.clear()
        drawSilk(silk, page, age + alpha)
        // Two that are read as one.
        const tied = page.findIndex(({ isTied }) => isTied)
        const both = tied > 0 ? [page[tied - 1], page[tied]] : []
        ribbon.visible =
          both.length > 0 && both.every(({ state }) => state !== "done")
        if (ribbon.visible) {
          const [from, to] = both.map(({ slot }) => SLOTS[slot]).sort((a, b) => a - b) // prettier-ignore
          const y = 16 * CELL - SHEET.over - SHEET.height + 20
          const edge = SHEET.width / 2
          const sag = 46 + Math.sin(at / 25) * 4
          ribbon.position.set((from + to) / 2, y + sag * 0.5 + 4)
          for (const [width, color] of [
            [15, "#1a0a2c"],
            [8, "#c452a8"],
          ] as const) {
            silk
              .moveTo(from + edge - 6, y)
              .quadraticCurveTo((from + to) / 2, y + sag, to - edge + 6, y)
              .stroke({ color, width })
          }
        }
        const joined = clamp((over + alpha - JOINS) / LANDS)
        member.visible = joined > 0
        member.alpha = joined
        member.scale.set(LEAF.size * (1 + (1 - joined) ** 2 * 2.4))
        marks.clear()
        for (const name of THINGS) {
          const thing = shines.find((one) => one.name === name)
          things[name].view.visible = false
          if (!thing) continue
          things[name].draw(thing, at, alpha)
          drawMarks(marks, thing, at, hall)
        }
      },
      lights: () =>
        shines.map(({ x, y, heir }) => ({
          x,
          y: y - 50,
          reach: 250,
          color: heir === "hero" ? [1, 0.5, 0.35] : [1, 0.85, 0.5],
          strength: 0.6,
        })),
    }
  },
}
