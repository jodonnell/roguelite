import { Container, Graphics } from "pixi.js"
import {
  arrivalsOf,
  type Beat,
  beatAt,
  FLIES,
  type Tale,
} from "@/src/session/belfry"
import type { Ancestor } from "@/src/sim/legacy"
import { clamp01, mix, smooth } from "@/src/draw/between"
import { createLines, type Line, nameLine } from "@/src/draw/belfry/lines"
import { type Slot, slotsFor } from "@/src/draw/belfry/slots"
import {
  bellWords,
  firstOf,
  lampWords,
  lostWords,
  othersWords,
  stairWords,
  winnerWords,
} from "@/src/draw/belfry/words"
import type { Light } from "@/src/draw/glass/filter"
import { createShards } from "@/src/draw/glass/shards"
import { INK } from "@/src/draw/look"
import { createRays } from "@/src/draw/moments/rays"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { createFeller } from "./feller"
import { createHints } from "./keys"
import type { Hands, Page } from "./page"
import { BELFRY_WORDS, BELL, CELL } from "./plates/belfry"
import { createPortrait } from "./portrait"
import { createSteps } from "./steps"
import { createSurface } from "./surface"
import { createTurner } from "./turner"
import { fitTo, GOLD, say, SEA } from "./text"

const STARS = ["#ffffff", "#ffe27a", "#ffc23e"]
const OPEN = [["empty"]] as const
/** From where it sets out: the breast of whoever is remembered. */
const FROM = { x: BELL.x, y: 590 }
/** Whoever it tells of becomes that light. */
const TURNS = 34
/** Who has won walks in on the left, and stands before the window. */
const HATCH = { x: 470, y: BELL.rim }
const LARGE = { width: 560, height: 560, scale: 3.1 }
const FELLER = { x: BELL.x, y: 196, size: 92, disc: 64 }

/** How light the great window is while nobody stands in it. */
const HEARTS: Partial<Record<Beat["what"], number>> = {
  bell: 0.2,
  others: 0.5,
}

type Pane = Readonly<{
  slot: Slot
  who: Ancestor
  view: Container
  fit: () => void
  /** When its light is there. Those who are home have always had one. */
  litAt: number
}>

/** One of the family in the bell, with its name below it. */
const createPane = (who: Ancestor, slot: Slot) => {
  const { x, y, size } = slot
  const wide = CELL.width * size - 14
  const high = CELL.height * size - 46
  const scale = [0, 0.62, 1.24, 1.8, 2.2][size]
  const portrait = createPortrait(who.hero, {
    width: wide,
    height: high,
    scale,
  })
  portrait.view.y = size > 1 ? -46 : -28
  const label = say(firstOf(who), 0, size > 1 ? -22 : -13, {
    size: size > 1 ? 32 : 22,
    color: who.hasWon ? GOLD : "#fff4d6",
  })
  const view = new Container({
    x,
    y,
    children: [portrait.view, fitTo(label, wide + 4)],
  })
  return { view, fit: portrait.fit }
}

/** Whoever is in the great window now, as large as it is. */
const createLarge = (who: Ancestor) => {
  const portrait = createPortrait(who.hero, LARGE)
  const view = new Container({ children: [portrait.view] })
  view.position.set(BELL.x, BELL.rim - 18)
  const foe = new Container({ x: FELLER.x, y: FELLER.y })
  if (who.felledBy) {
    const disc = new Graphics().circle(0, 0, FELLER.disc).fill("#40367c")
    disc.stroke({ color: INK, width: 5 })
    foe.addChild(disc, createFeller(who.felledBy, FELLER.size))
  }
  return { view, foe, fit: portrait.fit }
}

/**
 * The belfry, from inside: a great bell of glass that has a pane for each of the family.
 * Each who was lost is remembered, and its light goes to its pane, until all of it
 * shines.
 */
export const createBelfryPage = (hands: Hands): Page => {
  const surface = createSurface("belfry")
  const panes = new Container()
  const stand = new Container()
  // What has felled somebody falls behind the sill.
  const fellers = new Container()
  const window = new Graphics().rect(0, 0, STAGE_WIDTH, BELL.rim - 4).fill(INK)
  fellers.mask = window
  const rays = createRays("#ffe08a")
  rays.view.position.set(FROM.x, FROM.y)
  const climber = new Container()
  const hatch = new Graphics().rect(0, 0, STAGE_WIDTH, BELL.rim + 4).fill(INK)
  climber.mask = hatch
  const sparks = new Graphics()
  const shards = createShards()
  const words = createLines(
    BELFRY_WORDS.x,
    (BELFRY_WORDS.top + BELFRY_WORDS.bottom) / 2,
  )
  const hints = createHints(STAGE_WIDTH - 130, STAGE_HEIGHT - 36, 24)
  const white = new Graphics()
    .rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT)
    .fill("#fff0c0")
  const content = new Container({
    children: [
      panes,
      rays.view,
      window,
      fellers,
      stand,
      hatch,
      climber,
      sparks,
      shards.view,
      words.view,
      hints.view,
      white,
    ],
  })
  const view = new Container({
    children: [surface.view, createTurner(hands), content],
  })

  let tale: Tale | null = null
  let all: Pane[] = []
  let lines = new Map<Beat, readonly Line[]>()
  let climbing: ReturnType<typeof createPortrait> | null = null
  let large: ReturnType<typeof createLarge> | null = null
  let largeOf: Beat | null = null
  let lit = new Set<Pane>()
  let isStarted = false
  let time = 0
  const stepsIn = createSteps()

  const linesOf = (
    { what, one }: Beat,
    now: Tale,
    family: readonly Ancestor[],
  ): readonly Line[] => {
    const inTurn = (texts: readonly string[], first = 24, apart = 110) =>
      texts.map((text, i) => ({ text, at: first + i * apart }))
    switch (what) {
      case "stair":
        return inTurn(stairWords, 50)
      case "bell":
        return inTurn(bellWords(now), 20, 120)
      case "told": {
        const {
          name,
          lines: two,
          avenged,
        } = lostWords(now.told[one ?? 0], family)
        return [
          nameLine(name),
          { text: two[0], at: 44, size: 33 },
          { text: two[1], at: 130, size: 33, color: SEA },
          ...(avenged
            ? [{ text: avenged, at: 196, size: 28, color: GOLD }]
            : []),
        ]
      }
      case "others":
        return inTurn(othersWords(now), 10)
      case "last": {
        const { name, lines: two } = winnerWords(now, family)
        return [nameLine(name), ...inTurn(two, 50, 90)]
      }
      case "lamp":
        return inTurn(lampWords, 90)
      default:
        return []
    }
  }

  const clear = (from: Container) => {
    for (const child of from.removeChildren()) child.destroy({ children: true })
  }

  /** All groups that are nobody's, as light as it is by now. */
  const light = (now: Tale, { what }: Beat) => {
    const glow = surface.glow()
    if (!glow) return
    const way = { from: FROM, speed: 900 }
    const isDark = now.isFirst && what === "stair"
    const isAll = what === "lamp" || (!now.isFirst && what === "last")
    glow.turn("night", isDark ? 0.35 : isAll ? 1 : 0.55, way)
    glow.turn("stars", isDark ? 0.5 : 1, way)
    glow.turn("wall", 0.3)
    glow.turn("wood", isDark ? 0.15 : isAll ? 0.9 : 0.4, way)
    glow.turn("panel", 0.8)
    const bronze = isDark ? 0 : isAll ? 1 : now.isFirst ? 0.3 : 0.6
    glow.turn("bronze", bronze, { ...way, flash: isAll ? 0.6 : 0.15 })
    glow.turn("rim", isDark ? 0.25 : isAll ? 1 : 0.7, {
      from: HATCH,
      speed: 1100,
      flash: isAll ? 0.7 : 0,
    })
    const isLast = what === "last" || what === "lamp"
    const heart = isLast ? 1 : what === "told" ? 0.72 : (HEARTS[what] ?? 0)
    glow.turn("heart", isDark ? 0 : heart, {
      from: FROM,
      speed: 640,
      flash: what === "last" ? 0.7 : 0.15,
    })
  }

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter({ screen, legacy }) {
      if (screen.name !== "belfry") return
      ;({ tale } = screen)
      const { family } = legacy
      const now = tale
      time = 0
      isStarted = false
      lit = new Set()
      largeOf = null
      surface.glow()?.darken()
      shards.clear()
      for (const one of [panes, stand, fellers, climber]) clear(one)
      lines = new Map(
        now.beats.map((beat) => [beat, linesOf(beat, now, family)]),
      )
      const before = family.slice(0, -1)
      const arrivals = arrivalsOf(now)
      const slots = slotsFor(before.length)
      const out = before.length - slots.length
      all = before.slice(out).map((who, i) => ({
        who,
        slot: slots[i],
        ...createPane(who, slots[i]),
        litAt: arrivals.get(who) ?? -1,
      }))
      // The first of a family has nobody before it.
      for (const pane of all) panes.addChild(pane.view)
      climbing = createPortrait(now.winner.hero, {
        width: 200,
        height: 190,
        scale: 1.15,
      })
      climber.addChild(climbing.view)
    },
    draw({ screen }, { seconds, shown }) {
      if (!tale) return
      const now = tale
      // As it goes, the game is elsewhere, and all of it is alight.
      const outside = now.beats.find(({ what }) => what === "outside")
      const end = (outside?.from ?? 1) - 1
      const steps = screen.name === "belfry" ? Math.min(screen.steps, end) : end
      const beat = beatAt(now, steps)
      const at = steps - beat.from
      const left = beat.to - steps
      time += seconds
      const glow = surface.glow()
      if (glow) light(now, beat)

      // Who is in the great window
      if (largeOf !== beat) {
        largeOf = beat
        clear(stand)
        clear(fellers)
        const who =
          beat.what === "told"
            ? now.told[beat.one ?? 0]
            : beat.what === "last" || beat.what === "lamp"
              ? now.winner
              : null
        large = who && createLarge(who)
        if (large) {
          stand.addChild(large.view)
          fellers.addChild(large.foe)
        }
        if (beat.what === "last") {
          shards.star(FROM, 220)
          shards.burst(FROM, { count: 30, colors: STARS, speed: 15, size: 20 })
        }
        if (beat.what === "lamp") {
          for (const x of [480, 960, 1440]) {
            shards.burst(
              { x, y: 480 },
              { count: 18, colors: STARS, vy: -5, speed: 13, size: 20 },
            )
          }
        }
      }
      if (large) {
        large.fit()
        const isTold = beat.what === "told"
        const comes = beat.what === "lamp" ? 1 : smooth(at / 34)
        const goes = isTold ? smooth((TURNS + FLIES - left) / TURNS) : 0
        large.view.alpha = comes * (1 - goes)
        large.view.scale.set(mix(0.94, 1, comes) * (1 - goes * 0.7))
        large.view.y =
          mix(BELL.rim - 18, FROM.y + 70, goes) + Math.sin(time * 1.6) * 2
        // Once it is avenged, what felled it falls off the sill itself.
        const avenged = isTold ? (lines.get(beat)?.[3]?.at ?? Infinity) : 0
        const fall = Math.max(0, at - avenged - 14)
        large.foe.alpha = smooth((at - 40) / 20) * (1 - goes)
        large.foe.rotation = -Math.min(1.9, fall * 0.06)
        large.foe.y = FELLER.y + fall * fall * 0.3
        large.foe.visible = fall < 54
      }
      const isLast = beat.what === "last" || beat.what === "lamp"
      rays.draw(
        time * 60,
        430,
        isLast ? smooth(at / 50 + +(beat.what === "lamp")) * 0.7 : 0,
      )

      // The one who has won climbs in, and stands before the bell for a while.
      climbing?.fit()
      const stairs = now.isFirst ? beat : null
      const hasLeft = beat.what !== "stair" && beat.what !== "bell"
      const climb = stairs?.what === "stair" ? at : 9999
      const up = clamp01((climb - 30) / 150)
      const hops = Math.abs(Math.sin(up * Math.PI * 5))
      const walk = smooth((climb - 190) / 120)
      const pace = walk > 0 && walk < 1 ? Math.abs(Math.sin(walk * 15)) : 0
      climber.position.set(
        mix(HATCH.x, BELL.x, walk),
        HATCH.y + 4 + (1 - up) * 190 - hops * 16 - pace * 12,
      )
      climber.alpha = hasLeft ? 0 : beat.what === "bell" ? smooth(left / 30) : 1

      // Lights on their way to their panes
      sparks.clear()
      const flying: Light[] = []
      const isNew = stepsIn(seconds)
      for (const pane of all) {
        const { slot, litAt, who } = pane
        const to = { x: slot.x, y: slot.y - slot.size * 62 }
        const part = (steps - litAt + FLIES) / FLIES
        if (part > 0 && part < 1 && litAt > 0) {
          const go = smooth(part)
          const x = mix(FROM.x, to.x, go)
          const y = mix(FROM.y, to.y, go) - Math.sin(part * Math.PI) * 120
          sparks.circle(x, y, 22).fill({ color: "#ffd98a", alpha: 0.4 })
          sparks.circle(x, y, 11).fill("#fffbe8")
          for (let i = 0; i < isNew; i += 1) {
            shards.burst(
              { x, y },
              { count: 1, colors: STARS, speed: 3, size: 12 },
            )
          }
          if (flying.length < 4) {
            const strength = 1.5
            const color = [1, 0.85, 0.5] as const
            flying.push({ x, y, reach: 380, color, strength })
          }
        }
        // Who lives has had a light all along. It is seen with the bell.
        const isLit =
          litAt > 0 ? steps >= litAt : !(now.isFirst && beat.what === "stair")
        if (isLit && !lit.has(pane)) {
          lit.add(pane)
          const isFresh = litAt > 0
          for (const one of slot.panes) {
            glow?.turn(`pane ${one}`, isFresh || who.cameHome ? 0.95 : 0.8, {
              from: isFresh ? to : FROM,
              speed: isFresh ? 520 : 1000,
              flash: isFresh ? 0.9 : 0.1,
            })
          }
          if (isFresh && shown >= 1) {
            shards.star(to, 70 + slot.size * 22)
            shards.burst(to, { count: 9, colors: STARS, speed: 8, size: 14 })
          }
        }
        const is = lit.has(pane)
        pane.view.alpha +=
          ((is ? 1 : 0) - pane.view.alpha) * Math.min(1, seconds * 7)
        if (time < 4) pane.fit()
      }
      // Without glass nothing was lit: once it is there, all of that is done again.
      if (glow && !isStarted) {
        isStarted = true
        lit.clear()
      }
      // The panes that nobody has yet are lit by the one who has won.
      if (glow && all.length === 0 && isLast) {
        for (let pane = 0; pane < 99; pane += 1) {
          glow.turn(`pane ${pane}`, 0.9, { from: FROM, speed: 800, flash: 0.5 })
        }
      }

      for (let i = 0; i < isNew; i += 1) shards.step(OPEN)
      shards.draw(0)
      words.draw(lines.get(beat) ?? [], at)
      words.view.alpha = smooth(left / 16)
      hints.draw(steps > 100 ? [["confirm", "Go on"]] : [], hands.device())
      hints.view.alpha = 0.6
      // It gets so bright that one sees it from outside.
      white.alpha = beat.what === "lamp" ? smooth((40 - left) / 40) * 0.85 : 0
      content.alpha = shown

      const lights: Light[] = [...flying]
      if (!hasLeft) {
        const { x, y } = climber
        lights.push({
          x,
          y: y - 80,
          reach: 520,
          color: [1, 0.84, 0.55],
          strength: 1.1 * climber.alpha * clamp01(up * 2),
        })
      }
      lights.push({
        x: FROM.x + Math.sin(time * 0.6) * 60,
        y: FROM.y + Math.cos(time * 0.8) * 50,
        reach: isLast ? 900 : 420,
        color: [1, 0.86, 0.62],
        strength: isLast ? 0.7 : hasLeft ? 0.4 : 0,
      })
      surface.draw(seconds, shown, lights)
    },
  }
}
