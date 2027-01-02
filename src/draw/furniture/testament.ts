import { Container, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import type { Foe } from "@/src/sim/foes/foe"
import { BATH, CARPET, CAT, LIES } from "@/src/sim/foes/notarantulaThings"
import {
  type Heir,
  notaryIn,
  NOTHING,
  type Page,
  SHEET,
  sheetBox,
  sizeOf,
  type Thing,
  type ThingName,
  willOf,
} from "@/src/sim/foes/notarantulaWill"
import type { Run } from "@/src/sim/state"
import { mix } from "../between"
import {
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

const THINGS = Object.keys(thingGlass) as ThingName[]
const DANGER = "#ff3a1e"
/** What comes to her is good news for both. */
const GIFT = "#ffd25a"
const SILK = "#e8dcff"
const TURNS = 13
const DROPS = 26
const UNROLLS = 16
const FACE = 22
/** Her seal is seen on the floor for half a second. It does no harm, so it must not look so. */
const PRINTS = 30
const FLOOR = 16 * CELL

const colorOf = (heir: Heir) => (heir === "hero" ? DANGER : GIFT)
/** How large the picture of each is on a page of its own, and where. */
type Place = readonly [size: number, x: number, y: number]
const ALONE: Readonly<Record<ThingName, Place>> = {
  bath: [0.62, 0, 2],
  carpet: [0.78, 0, -44],
  cat: [1, 0, 2],
}
/** And where it is on the page that has everything on it. */
const AMONG: typeof ALONE = {
  bath: [0.42, 0, -40],
  carpet: [0.36, -46, -4],
  cat: [0.6, 42, 22],
}

/** The page, with whatever is on it now. */
const createSheet = (run: Run) => {
  const halo = createHalo(sheet)
  const pictures = THINGS.map((name) => ({
    name,
    view: createPart(thingGlass[name]).view,
  }))
  const face = drawHero(run.heir.hero, {}, null)
  face.scale.set(0.5)
  face.position.set(0, 48)
  const round = new Graphics().circle(0, 0, FACE).fill("#ffffff")
  const inside = new Container({ children: [face, round] })
  inside.mask = round
  const seals = {
    hero: new Container({ children: [createPart(heroSeal).view, inside] }),
    lord: createPart(ladySeal).view,
  }
  for (const seal of Object.values(seals)) seal.position.set(0, 66)
  const view = new Container({
    children: [
      halo,
      createPart(sheet).view,
      ...pictures.map((one) => one.view),
      ...Object.values(seals),
    ],
  })
  view.visible = false
  let shown: Page | null = null
  let turned = Infinity
  let dropped = 0
  const wear = ({ what, heir }: Page) => {
    for (const { name, view: picture } of pictures) {
      const [size, x, y] = (what === "all" ? AMONG : ALONE)[name]
      picture.visible = what === "all" || what === name
      picture.scale.set(size)
      picture.position.set(x, y)
    }
    seals.hero.visible = heir === "hero"
    seals.lord.visible = heir === "lord"
  }
  return {
    view,
    step(page: Page | null, age: number) {
      turned += 1
      if (!page) {
        dropped += 1
        return
      }
      if (age <= 1) turned = Infinity
      else if (page.heir !== shown?.heir) turned = 0
      shown = page
      dropped = 0
      wear(page)
    },
    draw(age: number, time: number, alpha: number) {
      const fallen = dropped > 0 ? dropped + alpha : 0
      view.visible = !!shown && fallen < DROPS
      if (!shown || !view.visible) return
      const { x, what, heir } = shown
      const size = sizeOf(what)
      const y = FLOOR - SHEET.over - (SHEET.height / 2) * size
      view.skew.y = 0
      if (fallen > 0) {
        const part = fallen / DROPS
        view.scale.set(size)
        view.position.set(x + Math.sin(part * 5) * 26, y + part * part * 140)
        view.rotation = Math.sin(part * 4) * 0.5
        view.alpha = 1 - part * part
        halo.alpha = 0
        return
      }
      const beat = 0.5 + 0.5 * Math.sin(time * 0.3)
      const open = clamp((age + alpha) / UNROLLS)
      const turn = turned + alpha
      const isTurning = turn < TURNS
      const flip = isTurning ? Math.cos((turn / TURNS) * Math.PI * 2) : 1
      const swell = size * (1.02 + beat * 0.02) * (0.1 + 0.9 * open)
      view.alpha = 1
      view.position.set(x, y + Math.sin(time / 31) * 3)
      view.rotation = Math.sin(time / 27) * 0.014 + Math.sin(time * 0.9) * 0.01
      view.scale.set((0.35 + 0.65 * Math.abs(flip)) * swell, swell)
      if (isTurning) view.skew.y = Math.sin((turn / TURNS) * Math.PI) * 0.2
      halo.tint = colorOf(heir)
      halo.alpha = 0.65 + beat * 0.35
      seals[heir].scale.set(isTurning ? 1.16 + (1 - turn / TURNS) * 0.5 : 1.16)
    },
  }
}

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
      const { steps, way, heir } = thing
      // What has to wait for others is only seen where it will come.
      const phase = steps < 0 ? "warns" : thing.phase
      const x = mix(thing.wasX, thing.x, alpha)
      const y = mix(thing.wasY, thing.y, alpha)
      const age = Math.max(0, steps + alpha)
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
          view.alpha = clamp((LIES - age) / 14)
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
      }
      wear(look, heir, glow)
    },
  }
}
type ThingFigure = ReturnType<typeof createThing>

/** Where something will come down, which is where nobody should be. */
const drawMarks = (marks: Graphics, thing: Thing, time: number) => {
  const { name, heir, toX, x, steps } = thing
  if (heir !== "hero") return
  const isWarning = thing.phase === "warns" || steps < 0
  const near = (steps < 0 ? 1 : clamp(steps / 12)) * (0.72 + 0.28 * Math.sin(time * 0.35)) // prettier-ignore
  const spotAt = (at: number, half: number) =>
    marks
      .ellipse(at, FLOOR - 4, half, 13)
      .fill({ color: "#8a1420", alpha: 0.55 * near })
      .stroke({ color: DANGER, width: 6, alpha: near })
  const isComing = thing.phase === "comes"
  if (name === "bath" && (isWarning || isComing)) spotAt(x, BATH.width / 2)
  const isToLeap = isWarning || (isComing && thing.y >= FLOOR - 1 && steps < 30)
  if (name === "cat" && isToLeap) spotAt(toX, CAT.width / 2)
}

/** One of the free leaves of the family tree behind her: see `familyTree.ts`. */
const LEAF = { x: 1178, y: 604, size: 1.3 }
/** So long after she is gone, she is found to be on it. */
const JOINS = 72
const LANDS = 16

/** Threads from the roof, by which the page hangs, and she herself, if she is up there. */
const drawSilk = (
  silk: Graphics,
  foe: Foe,
  { x: herX, y: herY }: Readonly<{ x: number; y: number }>,
  alpha: number,
) => {
  const { page, age } = willOf(foe)
  if (page) {
    const { top, left, right } = sheetBox(foe, page)
    const open = clamp((age + alpha) / 8)
    for (const [x, side] of [
      [left + 10, -1],
      [right - 10, 1],
    ]) {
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
  const isUp = clamp((foe.homeY - herY) / 20)
  if (isUp === 0) return
  silk
    .moveTo(herX - 40, CELL)
    .lineTo(herX - 40, herY - 140)
    .stroke({ color: SILK, width: 5, alpha: 0.85 * isUp })
}

/** The page that hangs in the hall of the Notarantula, and all that comes out of them. */
export const testament: FurnitureLook = {
  glasses: [
    sheet,
    heroSeal,
    ladySeal,
    shawl,
    ...Object.values(thingGlass),
    ...Object.values(catGlass),
  ],
  create(_, run) {
    const silk = new Graphics()
    const page = createSheet(run)
    const member = createPart(ladySeal).view
    member.position.set(LEAF.x, LEAF.y)
    const print = createPart(ladySeal).view
    const marks = new Graphics()
    const things = Object.fromEntries(
      THINGS.map((name) => [name, createThing(name)]),
    ) as Record<ThingName, ThingFigure>
    const view = new Container({
      children: [member, print, silk, page.view, marks],
    })
    const front = new Container({
      children: THINGS.map((name) => things[name].view),
    })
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
        const will = foe ? willOf(foe) : NOTHING
        page.step(will.page, will.age)
      },
      draw(now, alpha) {
        const foe = notaryIn(now)
        const will = foe ? willOf(foe) : NOTHING
        shines = will.things
        const at = time + alpha
        page.draw(will.age, at, alpha)
        silk.clear()
        if (foe) {
          const x = mix(foe.wasX, foe.x, alpha)
          drawSilk(silk, foe, { x, y: mix(foe.wasY, foe.y, alpha) }, alpha)
        }
        const left = will.print ? 1 - will.print.age / PRINTS : 0
        print.visible = left > 0
        if (will.print && print.visible) {
          print.position.set(will.print.x, FLOOR - 2)
          print.scale.set(2.5, 0.5)
          print.alpha = clamp(left * 4)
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
          drawMarks(marks, thing, at)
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
