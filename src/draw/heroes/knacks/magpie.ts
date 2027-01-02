import { middleOf } from "@/src/sim/body"
import { Container, Graphics, type PointData } from "pixi.js"
import type { GameEvent } from "@/src/sim/events"
import type { Hero } from "@/src/sim/hero"
import { COLLAR_SIZE, type MagpieKnack } from "@/src/sim/heroes/knacks/magpie"
import type { Run } from "@/src/sim/state"
import type { TrinketName } from "@/src/sim/trinkets"
import { RING_REACH } from "@/src/sim/trinkets/bell"
import { FIRE_REACH } from "@/src/sim/trinkets/flame"
import { SPLASH_REACH } from "@/src/sim/trinkets/ink"
import type { Lying, Thrown } from "@/src/sim/trinkets/trinket"
import { highReach } from "@/src/sim/strike"
import { mix, placeOf } from "../../between"
import { createHalo } from "../../glass/halo"
import { createPart } from "../../glass/part"
import { createStreaks, type StreakLook } from "../../glass/streaks"
import { INK } from "../../look"
import type { Sparks } from "../../sparks/sparks"
import { trinketLooks } from "../../trinkets"
import type { LyingView } from "../../trinkets/look"
import { cutOf } from "../moves"
import type { KnackLook, KnackView } from "./look"
import { drawString } from "./magpieAims"

const names = Object.keys(trinketLooks) as TrinketName[]
/** What its own light looks like. */
const COLORS = ["#3466a8", "#f4faff", "#5a9ae0"]
const GOLD = "#ffcf4a"
const PALE = ["#ffffff", "#e4f6ff", "#fff8e0"]
/** What was taken out of a blow still glows from it. */
const EMBERS = ["#ffb43c", "#fff3c4", "#ff8a2c"]
const hotLook: StreakLook = { colors: EMBERS, taper: 0.5, width: 0.9 }
/** As if its tail had swept through there. */
const flitLook: StreakLook = {
  colors: ["#2a9aa0", "#dff6ff", "#4cc0ee"],
  taper: 0.3,
  width: 0.9,
}

/** How large a trinket is in the air, and on the string that it trails. */
const THROWN_SIZE = 0.82
const THROWN_HOT = 1.5
const NEXT_SIZE = 0.8
const CARRIED_SIZE = 0.62
/** Where the string is tied, seen from the feet, and how far apart they hang. */
const TIED = { x: -20, y: -62 }
/** A stolen attack isn't on the string: it is held up, ready to be thrown. */
const HOT_HAND = { x: -88, y: -136 }
const HOT_SIZE = 1.12
const BEAD_GAP = 29
const BEAD_WEIGHT = 0.9
const STEAL_STEPS = 15

const wayBetween = (a: PointData, b: PointData, part: number): PointData => ({
  x: mix(a.x, b.x, part),
  y: mix(a.y, b.y, part),
})

/** How wide a stab is, and how near to the thief it begins. */
const STAB_WIDE = 11
const STAB_FROM = 30
const STAB_STEPS = 6
type Needle = PointData & {
  wayX: number
  wayY: number
  long: number
  age: number
}

/** A star of sharp embers around it. */
const HEAT_RAYS = 7
const drawHeat = (g: Graphics) => {
  for (let i = 0; i < HEAT_RAYS; i += 1) {
    const turn = (i / HEAT_RAYS) * Math.PI * 2
    const at = (far: number, aside: number): [number, number] => [
      Math.cos(turn + aside) * far,
      Math.sin(turn + aside) * far,
    ]
    const long = i % 2 === 0 ? 50 : 40
    g.poly([...at(20, -0.36), ...at(long, 0), ...at(20, 0.36)])
      .fill(EMBERS[i % 2])
      .stroke({ color: INK, width: 3.5, join: "round" })
  }
}

/** A trinket of every kind, of which one is seen. */
const createAny = (glow = 0) => {
  const view = new Container()
  const heat = new Graphics()
  const pictures = new Container()
  let wasHot = false
  for (const name of names) {
    const { glass, colors } = trinketLooks[name]
    const one = new Container({ visible: false, label: name })
    if (glow > 0) {
      const halo = createHalo(glass)
      halo.tint = colors[0]
      halo.alpha = glow
      one.addChild(halo)
    }
    one.addChild(createPart(glass).view)
    pictures.addChild(one)
  }
  view.addChild(heat, pictures)
  return {
    view,
    show(name: TrinketName | undefined, isHot = false) {
      view.visible = name !== undefined
      for (const one of pictures.children) one.visible = one.label === name
      heat.visible = isHot
      if (!isHot) return
      if (!wasHot) drawHeat(heat)
      wasHot = true
      heat.rotation += 0.06
    },
  }
}

type Bead = { was: PointData; now: PointData }

/**
 * What it has stolen hangs on a string behind it, like a tail. The last is next
 * to it, is the largest, and is thrown first.
 */
const createTail = () => {
  const string = new Graphics()
  const pictures = Array.from({ length: COLLAR_SIZE }, () => createAny(0.4))
  const view = new Container({
    children: [string, ...pictures.map((one) => one.view).toReversed()],
  })
  const beads: Bead[] = pictures.map(() => ({
    was: { x: 0, y: 0 },
    now: { x: 0, y: 0 },
  }))
  const tiedTo = ({ x, y }: PointData, facing: number) => ({
    x: x + TIED.x * facing,
    y: y + TIED.y,
  })
  /** Where each hangs when all is quiet: down behind its back. */
  const hangs = (at: PointData, facing: number) => ({
    x: at.x - facing * BEAD_GAP * 0.62,
    y: at.y + BEAD_GAP * 0.78,
  })
  let grown = 1

  return {
    view,
    /** The next one has changed, and jumps. */
    pop() {
      grown = 1.4
    },
    reset(hero: Hero) {
      let at = tiedTo(hero, hero.facing)
      for (const bead of beads) {
        at = hangs(at, hero.facing)
        bead.now = at
        bead.was = at
      }
    },
    step(hero: Hero) {
      grown = mix(grown, 1, 0.2)
      let at = tiedTo(hero, hero.facing)
      for (const bead of beads) {
        const speed = {
          x: (bead.now.x - bead.was.x) * 0.8,
          y: (bead.now.y - bead.was.y) * 0.8,
        }
        const rest = hangs(at, hero.facing)
        let x = bead.now.x + speed.x + (rest.x - bead.now.x) * 0.06
        let y = bead.now.y + speed.y + BEAD_WEIGHT
        // The string is as long as it is.
        const long = Math.max(0.01, Math.hypot(x - at.x, y - at.y))
        x = at.x + ((x - at.x) / long) * BEAD_GAP
        y = at.y + ((y - at.y) / long) * BEAD_GAP
        // Down on the floor it lies, rather than going through it.
        if (hero.isGrounded) y = Math.min(y, hero.y - 14)
        bead.was = bead.now
        bead.now = { x, y }
        at = bead.now
      }
    },
    hold() {
      for (const bead of beads) bead.was = bead.now
    },
    draw(
      { collar }: MagpieKnack,
      hero: Hero,
      alpha: number,
      /** One is still on its way to it. */
      coming: number,
      time: number,
    ) {
      const seen = collar.slice(0, collar.length - coming).toReversed()
      const from = tiedTo(placeOf(hero, alpha), hero.facing)
      string.clear()
      let last = from
      pictures.forEach((picture, i) => {
        const held = seen[i]
        picture.show(held?.trinket, held?.isHot)
        if (!held) return
        if (i === 0 && held.isHot) {
          const { x, y } = placeOf(hero, alpha)
          const shiver = Math.sin(time * 0.9) * 1.6
          picture.view.position.set(
            x + HOT_HAND.x * hero.facing,
            y + HOT_HAND.y + shiver,
          )
          picture.view.rotation = 0
          picture.view.scale.set(HOT_SIZE * grown)
          return
        }
        const { was, now } = beads[i]
        const at = wayBetween(was, now, alpha)
        picture.view.position.copyFrom(at)
        picture.view.rotation = Math.atan2(at.x - last.x, last.y - at.y) * -0.4
        picture.view.scale.set(i === 0 ? NEXT_SIZE * grown : CARRIED_SIZE)
        string
          .moveTo(last.x, last.y)
          .lineTo(at.x, at.y)
          .stroke({ color: INK, width: 6, cap: "round" })
          .moveTo(last.x, last.y)
          .lineTo(at.x, at.y)
          .stroke({ color: GOLD, width: 2.4, cap: "round" })
        last = at
      })
    },
  }
}

/** Three sockets at the health bar. The next to be thrown is in the gold one. */
const SOCKET_WIDTH = 39
const createGauge = () => {
  const view = new Container()
  const sockets = Array.from({ length: COLLAR_SIZE }, (_, i) => {
    const x = (i - 1) * SOCKET_WIDTH
    const ring = new Graphics()
    const picture = createAny()
    picture.view.position.set(x, 0)
    view.addChild(ring, picture.view)
    return { x, ring, picture }
  })
  return {
    view,
    /** With an upturned pocket all of them go at once. */
    draw({ collar }: MagpieKnack, isAll: boolean) {
      sockets.forEach(({ x, ring, picture }, i) => {
        const isNext = isAll ? i < collar.length : i === collar.length - 1
        const isHot = !!collar[i]?.isHot
        picture.show(collar[i]?.trinket)
        picture.view.scale.set(isNext ? 0.52 : 0.42)
        const points: number[] = []
        for (let corner = 0; corner < 7; corner += 1) {
          const way = (corner / 7) * Math.PI * 2 - Math.PI / 2
          const far = isNext ? 20 : 16
          points.push(x + Math.cos(way) * far, Math.sin(way) * far)
        }
        ring
          .clear()
          .poly(points)
          .fill(isHot ? "#c8701c" : isNext ? "#3a4f86" : "#252c4a")
          .stroke({ color: INK, width: 7, join: "round" })
          .poly(points)
          .stroke({
            color: isHot ? EMBERS[1] : isNext ? GOLD : "#6a7ab0",
            width: 3,
            join: "round",
          })
      })
    },
  }
}

/** A band from the thief to where its ribbon holds on, in panes that wave. */
const PANE = 26
const drawBand = (
  g: Graphics,
  from: PointData,
  to: PointData,
  time: number,
) => {
  const [across, down] = [to.x - from.x, to.y - from.y]
  const long = Math.hypot(across, down)
  if (long < 8) return
  const [cos, sin] = [across / long, down / long]
  const count = Math.max(1, Math.round(long / PANE))
  const at = (i: number, aside: number) => {
    const part = i / count
    const wave = Math.sin(part * 9 - time * 0.9) * 7 * Math.sin(part * Math.PI)
    const along = part * long
    return [
      from.x + cos * along - sin * (aside + wave),
      from.y + sin * along + cos * (aside + wave),
    ]
  }
  const { colors } = trinketLooks.ribbon
  for (let i = 0; i < count; i += 1) {
    g.poly([...at(i, -6), ...at(i + 1, -6), ...at(i + 1, 6), ...at(i, 6)])
      .fill(colors[i % colors.length])
      .stroke({ color: INK, width: 3, join: "round" })
  }
}

type Stolen = { name: TrinketName; from: PointData; age: number }

const create = (sparks: Sparks): KnackView => {
  const tail = createTail()
  const gauge = createGauge()
  const streaks = createStreaks()
  const stabs = new Graphics()
  let needles: Needle[] = []
  const band = new Graphics()
  const lying = new Container()
  const flying = new Container()
  const behind = new Container({ children: [streaks.view] })
  /** What was taken, on its way from a foe to the string. */
  const takenView = createAny(0.7)
  const before = new Container({
    children: [tail.view, band, flying, takenView.view, stabs],
  })
  const thrownViews = new Map<Thrown, ReturnType<typeof createAny>>()
  const lyingViews = new Map<Lying, LyingView>()
  let taken: Stolen | null = null
  let time = 0
  let lastStep = -1
  let isStill = false
  let isNew = true
  let streakOf: unknown = null
  let stabOf: string | null = null
  /** How many rings of a bell are still to come, and from where. */
  let tolls: { at: PointData; left: number } | null = null

  const colorsOf = (name: TrinketName | undefined) =>
    name ? trinketLooks[name].colors : COLORS

  const clear = () => {
    streaks.clear()
    needles = []
    taken = null
    tolls = null
    streakOf = null
    isNew = true
  }

  const feel = (run: Run, state: MagpieKnack, event: GameEvent) => {
    if (event.type === "room") clear()
    if (event.type !== "knack") return
    const { what } = event
    const { hero } = run
    const next = state.collar.at(-1)?.trinket
    const chest = middleOf(hero)
    switch (what) {
      case "stole":
      case "plucked": {
        if (!next) break
        const isBig = what === "stole"
        taken = { name: next, from: { x: event.x, y: event.y }, age: 0 }
        sparks.crack(event, { reach: isBig ? 66 : 50, colors: PALE })
        sparks.glow(event, isBig ? 150 : 90, colorsOf(next)[0])
        sparks.burst(event, {
          count: isBig ? 14 : 8,
          colors: ["#ffffff", ...colorsOf(next)],
          vx: Math.sign(hero.vx) * -5,
          vy: -5,
          speed: 9,
        })
        break
      }
      case "snatched": {
        if (!next) break
        // Out of the middle of a blow: all of it is light for a moment.
        taken = { name: next, from: { x: event.x, y: event.y }, age: 0 }
        sparks.crack(event, { reach: 120, colors: PALE })
        sparks.glow(event, 230, EMBERS[0])
        sparks.burst(event, {
          count: 16,
          colors: [...EMBERS, "#ffffff"],
          vx: Math.sign(hero.vx) * -9,
          vy: -4,
          speed: 10,
          size: 34,
        })
        break
      }
      case "paid back":
        // The heaviest blow that it has: a star, and large splinters that fly on.
        sparks.crack(event, { reach: 190, colors: PALE })
        sparks.glow(event, 300, EMBERS[0])
        sparks.burst(event, {
          count: 18,
          colors: [...EMBERS, "#ffffff"],
          vx: state.lastThrow.x * 11,
          vy: state.lastThrow.y * 11 - 4,
          speed: 13,
          size: 50,
        })
        break
      case "marked":
        sparks.crack(event, { reach: 60, colors: PALE })
        sparks.burst(event, {
          count: 5,
          colors: COLORS,
          vx: Math.sign(hero.vx) * 6,
          vy: -5,
          speed: 5,
          gravity: 0.2,
        })
        break
      case "grab":
        sparks.burst(event, {
          count: 3,
          colors: COLORS,
          speed: 4,
          size: 20,
          life: 16,
        })
        break
      case "threw back":
        // It is torn loose: light the way that it goes, and some of it stays behind.
        sparks.glow(event, 130, EMBERS[0])
        sparks.burst(event, {
          count: 7,
          colors: EMBERS,
          vx: state.lastThrow.x * 9,
          vy: state.lastThrow.y * 9,
          speed: 5,
          size: 26,
        })
        break
      case "threw":
        tail.pop()
        sparks.crack(
          {
            x: event.x + state.lastThrow.x * 74,
            y: event.y + state.lastThrow.y * 74,
          },
          { reach: 34, colors: PALE },
        )
        break
      case "caught":
        tail.pop()
        sparks.ring(chest, 58, colorsOf(next))
        sparks.glow(chest, 90, colorsOf(next)[0])
        break
      case "broke":
        sparks.burst(event, { count: 10, colors: colorsOf("brass"), speed: 8 })
        break
      case "brass":
        sparks.crack(event, { reach: 48, colors: PALE })
        sparks.ring(event, 52, colorsOf("brass"))
        sparks.burst(event, {
          count: 5,
          colors: colorsOf("brass"),
          speed: 8,
          size: 22,
        })
        break
      case "flame":
        sparks.glow({ x: event.x, y: event.y - 30 }, 190, "#ffd45a")
        for (const vx of [-9, 9]) {
          sparks.burst(
            { x: event.x, y: event.y - 8 },
            {
              count: 9,
              colors: colorsOf("flame"),
              vx,
              vy: -7,
              speed: 5,
              gravity: 0.3,
            },
          )
        }
        break
      case "bell":
        sparks.glow(event, RING_REACH, "#5ad8d0")
        tolls = { at: { x: event.x, y: event.y }, left: 3 }
        break
      case "ink":
      case "splash": {
        const isSplash = what === "splash"
        const at = { x: event.x, y: event.y - (isSplash ? 0 : 10) }
        if (isSplash) sparks.ring(at, SPLASH_REACH, colorsOf("ink"))
        sparks.glow(at, isSplash ? 210 : 110, "#9a72ff")
        sparks.burst(at, {
          count: isSplash ? 28 : 12,
          colors: colorsOf("ink"),
          vy: -6,
          speed: isSplash ? 14 : 8,
          size: 37,
        })
        break
      }
      case "ribbon":
        sparks.crack(event, { reach: 40, colors: PALE })
        sparks.ring(event, 46, colorsOf("ribbon"))
        break
      case "moon":
        sparks.glow(event, 260, "#a8d8ff")
        sparks.ring(event, 110, colorsOf("moon"))
        break
      case "stamp":
        sparks.crack(event, { reach: 60, colors: PALE })
        sparks.ring(event, 74, colorsOf("stamp"))
        break
    }
  }

  /** The light that it leaves behind, on its way through a foe above all. */
  const leaveLight = (hero: Hero, { act }: MagpieKnack) => {
    const isFast =
      act?.what === "flit" || act?.what === "pulled" || hero.move === "dash"
    if (!isFast) {
      if (streakOf === "hero") streakOf = null
      return
    }
    const across = hero.x - hero.wasX
    const down = hero.y - hero.wasY
    const fast = Math.hypot(across, down)
    if (fast < 6) return
    if (streakOf !== "hero") streaks.begin(flitLook)
    streakOf = "hero"
    const { x, y } = middleOf(hero)
    // It is as wide as the thief, across the way that it goes.
    const wide = 38
    const aside = { x: (-down / fast) * wide, y: (across / fast) * wide }
    // Cut finer than its steps, or its panes would be as long as itself.
    for (const part of [0.5, 1]) {
      const at = { x: x - across * (1 - part), y: y - down * (1 - part) }
      streaks.add({
        outer: { x: at.x - aside.x, y: at.y - aside.y },
        inner: { x: at.x + aside.x, y: at.y + aside.y },
      })
    }
  }

  /** Each stab is one long needle of light, from the hand to where it still hits. */
  const leaveStab = (run: Run) => {
    const { hero, stats, weapon } = run
    needles = needles.filter((one) => (one.age += 1) <= STAB_STEPS)
    const cut = weapon ? null : cutOf(run)
    const name = cut && `stab ${hero.swings} ${cut.cut}`
    if (!cut || name === stabOf) return
    stabOf = name
    const isNear = (hero.swings + cut.cut) % 2 === 0
    const { isHigh, isGrounded } = hero
    // In the air it goes down ahead, and no lower than it hits.
    const usual = isHigh ? -Math.PI / 2 : isGrounded ? 0 : 0.72
    const turn = usual + (isNear ? -0.1 : 0.12)
    needles.push({
      x: hero.x,
      y: hero.y - hero.height * (isNear ? 0.56 : 0.44),
      wayX: Math.cos(turn) * hero.facing,
      wayY: Math.sin(turn),
      long: isHigh ? highReach(stats) : stats.reach,
      age: 0,
    })
  }

  const drawStabs = (alpha: number) => {
    stabs.clear()
    for (const { x, y, wayX, wayY, long, age } of needles) {
      const part = Math.min(1, (age + alpha) / STAB_STEPS)
      // Its end runs after its tip, and it gets slimmer.
      const from = mix(STAB_FROM, long * 0.8, part ** 1.6)
      const wide = STAB_WIDE * (1 - part)
      const at = (far: number, aside: number): [number, number] => [
        x + wayX * far - wayY * aside,
        y + wayY * far + wayX * aside,
      ]
      const belly = mix(from, long, 0.72)
      const needle = (more: number) => [
        ...at(from, 0),
        ...at(belly, -wide - more),
        ...at(long + more * 2, 0),
        ...at(belly, wide + more),
      ]
      stabs
        .poly(needle(6))
        .fill({ color: COLORS[2], alpha: 0.45 })
        .poly(needle(0))
        .fill(PALE[1])
        .stroke({ color: INK, width: 2.5, join: "round" })
    }
  }

  /** Splinters fall off whatever flies. */
  const shed = ({ thrown }: MagpieKnack) => {
    // One of them leaves a tail, if it is hot.
    const hot = thrown.find(({ isHot }) => isHot)
    if (!hot && streakOf === "hot") streakOf = null
    if (hot && streakOf !== "hero") {
      if (streakOf !== "hot") streaks.begin(hotLook)
      streakOf = "hot"
      const fast = Math.max(1, Math.hypot(hot.vx, hot.vy))
      const wide = { x: (-hot.vy / fast) * 24, y: (hot.vx / fast) * 24 }
      for (const part of [0.5, 1]) {
        const x = mix(hot.wasX, hot.x, part)
        const y = mix(hot.wasY, hot.y, part) - hot.height / 2
        streaks.add({
          outer: { x: x - wide.x, y: y - wide.y },
          inner: { x: x + wide.x, y: y + wide.y },
        })
      }
    }
    for (const one of thrown) {
      if (one.age % 2 !== 0) continue
      sparks.burst(
        { x: one.x, y: one.y - one.height / 2 },
        {
          count: 1,
          colors: [(one.isHot ? EMBERS : colorsOf(one.trinket))[one.age % 3]],
          vx: one.vx * 0.12,
          speed: 1.5,
          size: 29,
          gravity: 0.1,
          life: 16,
        },
      )
    }
  }

  /** Its knife leaves a scratch of light in the wall that it is on. */
  const scratch = ({ x, y, vy, width, cling }: Hero) => {
    if (cling === 0 || time % 3 !== 0) return
    sparks.burst(
      // Its hands scratch on the way down, and its feet on the way up.
      { x: x + cling * (width / 2), y: y - (vy > 0 ? 112 : 8) },
      {
        count: 1,
        colors: ["#e4f6ff", GOLD],
        vx: cling * 2,
        vy: vy > 0 ? -5 : 3,
        speed: 2,
        size: 18,
        life: 16,
      },
    )
  }

  const move = (run: Run, state: MagpieKnack) => {
    const { hero } = run
    time += 1
    if (isNew) tail.reset(hero)
    isNew = false
    tail.step(hero)
    if (taken) {
      taken.age += 1
      if (taken.age >= STEAL_STEPS) {
        sparks.glow(middleOf(hero), 60, colorsOf(taken.name)[0])
        taken = null
        tail.pop()
      }
    }
    if (tolls && time % 5 === 0) {
      sparks.ring(
        tolls.at,
        RING_REACH * (0.55 + tolls.left * 0.15),
        colorsOf("bell"),
      )
      tolls.left -= 1
      if (tolls.left === 0) tolls = null
    }
    streaks.step()
    leaveLight(hero, state)
    leaveStab(run)
    scratch(hero)
    shed(state)
    for (const { trinket, age, x, y } of state.lying) {
      if (trinket !== "flame" || age % 5 !== 0) continue
      const aside = (Math.random() - 0.5) * 1.7 * FIRE_REACH
      sparks.burst(
        { x: x + aside, y: y - 26 },
        {
          count: 1,
          colors: colorsOf("flame"),
          vy: -3,
          speed: 1,
          size: 15,
          gravity: -0.05,
          life: 26,
        },
      )
    }
  }

  const drawThrown = ({ thrown }: MagpieKnack, alpha: number) => {
    for (const [one, view] of thrownViews) {
      if (thrown.includes(one)) continue
      view.view.destroy({ children: true })
      thrownViews.delete(one)
    }
    for (const one of thrown) {
      let view = thrownViews.get(one)
      if (!view) {
        view = createAny(0.75)
        thrownViews.set(one, view)
        flying.addChild(view.view)
      }
      const { x, y } = placeOf(one, alpha)
      view.show(one.trinket, one.isHot)
      const { spin, points = 0 } = trinketLooks[one.trinket]
      view.view.position.set(x, y - one.height / 2)
      const size = one.isHot ? THROWN_HOT : THROWN_SIZE
      view.view.scale.set(one.isMore ? size * 0.66 : size)
      view.view.rotation =
        spin === undefined
          ? Math.atan2(one.vy, one.vx) + points
          : (one.age + alpha) * spin * (one.vx < 0 ? -1 : 1)
    }
  }

  const drawLying = (run: Run, state: MagpieKnack, alpha: number) => {
    for (const [one, { view }] of lyingViews) {
      if (state.lying.includes(one)) continue
      view.destroy({ children: true })
      lyingViews.delete(one)
    }
    for (const one of state.lying) {
      let view = lyingViews.get(one)
      if (!view) {
        view = trinketLooks[one.trinket].lies?.create()
        if (!view) continue
        lyingViews.set(one, view)
        lying.addChild(view.view)
      }
      view.view.position.set(one.x, one.y)
      view.draw(one, one.age + alpha, run.rooms[run.at].grid)
    }
  }

  return {
    far: lying,
    behind,
    before,
    gauge: gauge.view,
    step(run) {
      const state = run.hero.knack
      if (state?.of !== "magpie") return
      for (const event of run.events) feel(run, state, event)
      if (run.step !== lastStep) move(run, state)
      isStill = run.step === lastStep || run.freeze > 0
      if (isStill) tail.hold()
      lastStep = run.step
    },
    draw(run, given) {
      const { hero } = run
      const state = hero.knack
      if (state?.of !== "magpie") return
      const alpha = isStill ? 1 : given
      const at = placeOf(hero, given)
      tail.draw(state, hero, given, taken ? 1 : 0, time)
      tail.view.visible = run.ending !== "fallen"
      gauge.draw(state, run.finds.has.includes("upturnedPocket"))
      drawThrown(state, alpha)
      drawLying(run, state, alpha)
      takenView.show(taken?.name, state.collar.at(-1)?.isHot)
      if (taken) {
        // It hangs in the air for a moment, and then flies after the thief.
        const part = Math.min(1, (taken.age + alpha) / STEAL_STEPS)
        const end = state.collar.at(-1)?.isHot ? HOT_HAND : TIED
        const to = { x: at.x + end.x * hero.facing, y: at.y + end.y }
        const spot = wayBetween(taken.from, to, part ** 1.8)
        // Over the star first, so that it is seen what it is.
        const up = 54 * (1 - part) + Math.sin(part * Math.PI) * 40
        takenView.view.position.set(spot.x, spot.y - up)
        takenView.view.rotation = part ** 2 * Math.PI * 2
        const size = state.collar.at(-1)?.isHot ? HOT_SIZE : NEXT_SIZE
        takenView.view.scale.set(mix(1.5, size, part))
      }
      band.clear()
      drawString(band, run, state, alpha)
      const hand = { x: at.x + hero.facing * 40, y: at.y - 50 }
      if (state.pull) drawBand(band, hand, state.pull, time)
      for (const one of state.thrown) {
        if (one.trinket !== "ribbon") continue
        const { x, y } = placeOf(one, alpha)
        drawBand(band, hand, { x, y: y - one.height / 2 }, time)
      }
      streaks.draw(alpha)
      drawStabs(alpha)
    },
  }
}

/** All that it has stolen, wherever that is, and the light of its thefts. */
export const magpie: KnackLook = {
  pictures: Object.values(trinketLooks).flatMap(({ glass, lies }) => [
    glass,
    ...(lies?.pictures ?? []),
  ]),
  create,
}
