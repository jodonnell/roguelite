import { foeWith } from "@/src/sim/foes/foe"
import { Container, Graphics } from "pixi.js"
import { type Bee, HONEY_STEPS } from "@/src/sim/heroes/knacks/bees/bee"
import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import { mix, placeOf } from "../../between"
import { line } from "../../glass/brush"
import type { Glass } from "../../glass/paintPart"
import { createHalo } from "../../glass/halo"
import { createPart } from "../../glass/part"
import { oval } from "../faces"
import { INK } from "../../look"
import { GRIP_STEPS } from "@/src/sim/heroes/knacks/bees/lift"
import { drawAim } from "./bees/aim"
import { chandelierGlass, createChandelier } from "./bees/chandelier"
import { drawComb } from "./bees/comb"
import { drawStorm } from "./bees/storm"
import { drawStroke, type Stroke, STROKE_STEPS } from "./bees/stroke"
import type { KnackLook } from "./look"

const NIGHT = "#2a1a30"
const HONEY = ["#ffd45a", "#fff2b8", "#ffb52a"]
const HONEYED = { colors: HONEY, speed: 7, gravity: 0.3 }
const LOST = { colors: ["#c8ecf4", "#6a6690"], speed: 3, vy: -1 }

/** A fat bee that flies to the right. */
const body: Glass = [
  {
    points: [-34, 0, -20, -7, -20, 7],
    colors: [NIGHT],
    isSharp: true,
    light: 0.5,
    outer: 2,
  },
  {
    points: oval(-2, 0, 23, 17),
    colors: ["#ffb82a"],
    light: 1.5,
    outer: 4.5,
    painted: {
      deep: "#c8501c",
      high: "#fff0a0",
      strokes: [-17, -7, 3].map((x) =>
        line([x, -17, x + 4, 0, x, 17], 5.4, { paint: NIGHT, strength: 1 }),
      ),
    },
  },
  {
    points: oval(16, -2, 11, 11),
    colors: ["#ffd45a"],
    light: 1.4,
    outer: 4,
    painted: { high: "#fff6c0" },
  },
  { points: oval(20, -4, 3.6, 4.4), colors: [NIGHT], light: 0.3, outer: 0 },
]
const wing: Glass = [
  {
    points: [0, 0, -14, -12, -20, -32, -4, -36, 8, -16],
    colors: ["#c8ecf4"],
    light: 1.4,
    outer: 3,
    painted: {
      strokes: [
        line([2, -4, -6, -18, -10, -33], 1.6, { strength: 0.5 }),
        line([2, -6, 0, -20, -3, -34], 1.6, { strength: 0.5 }),
      ],
    },
  },
]

const SCALE = 0.6
/** One that is cross, or called, looks like twice the bee. */
const CROSS_SCALE = 0.95

const beesOf = ({ hero }: Run): readonly Bee[] =>
  hero.knack?.of === "beekeeper" ? hero.knack.bees : []

const createBeeView = () => {
  const wings = [createPart(wing).view, createPart(wing).view]
  const halo = createHalo(body, 12)
  halo.tint = "#ffc42e"
  halo.blendMode = "add"
  const view = new Container({
    children: [halo, wings[0], createPart(body).view, wings[1]],
  })
  let ahead = 1
  let turn = 0
  let size = SCALE
  return {
    view,
    draw(bee: Bee, time: number, alpha: number, sat: number) {
      const { x, y } = placeOf(bee, alpha)
      const { vx, vy, task } = bee
      const isGrown = bee.isCross || task === "called"
      const isFast = Math.hypot(vx, vy) > 6
      if (Math.abs(vx) > 1) ahead = vx < 0 ? -1 : 1
      const to = isFast ? Math.atan2(vy, Math.abs(vx)) : 0.12
      turn += (to - turn) * 0.4
      view.position.set(
        x,
        y - bee.height / 2 + Math.sin(time * 0.5) * 2 * (1 - sat),
      )
      halo.alpha = isGrown ? 1 : task === "carry" ? 0.8 : 0
      halo.tint = task === "down" ? "#c8ecf4" : "#ffc42e"
      size += ((isGrown ? CROSS_SCALE : SCALE) - size) * 0.3
      view.scale.set(ahead * size, size)
      view.rotation = ahead * turn
      view.alpha = 1
      if (task === "down") {
        // On its back, with its wings under it.
        view.rotation = isFast
          ? time * 0.4
          : Math.PI + Math.sin(time * 0.3) * 0.12
        view.position.set(x, y - 9)
        // One has to find it, whatever else goes on there, once it can be picked up.
        if (!isFast) halo.alpha = 0.8 + Math.sin(time * 0.16) * 0.2
      }
      wings.forEach((one, i) => {
        one.position.set(-2 + i * 5, -10)
        one.rotation =
          Math.sin(time * 1.9 + i * 0.8) * 0.55 * (1 - sat * 0.94) -
          0.1 -
          sat * 0.5
      })
    },
  }
}

const GAUGE_APART = 32
const GAUGE_SCALE = 0.62

/** One bee for each that she has. Those that are out are only shadows. */
const createGauge = () => {
  const view = new Container()
  const icons: Container[] = []
  return {
    view,
    draw(bees: readonly Bee[]) {
      while (icons.length < bees.length) {
        const icon = new Container({
          children: [createPart(wing).view, createPart(body).view],
        })
        icon.scale.set(GAUGE_SCALE)
        // Three over two, as in a comb: a full row is what it takes to guard her.
        const i = icons.length
        const isOver = i < Math.ceil(bees.length / 2)
        const inRow = isOver ? i : i - Math.ceil(bees.length / 2)
        const row = isOver
          ? Math.ceil(bees.length / 2)
          : Math.floor(bees.length / 2)
        icon.position.set(
          (inRow - (row - 1) / 2) * GAUGE_APART,
          isOver ? -8 : 18,
        )
        icons.push(view.addChild(icon))
      }
      const home = bees.filter(({ task }) => task === "home").length
      icons.forEach((icon, i) => {
        icon.tint = i < home ? 0xffffff : 0x6a6690
      })
    },
  }
}

/** Threads of honey, from the bees to whom they carry. */
const drawThreads = (threads: Graphics, run: Run, part: number) => {
  threads.clear()
  const { knack } = run.hero
  const lift = knack?.of === "beekeeper" ? knack.lift : null
  if (!lift) return
  const foe = foeWith(run, lift.foe)
  const to = foe ?? run.hero
  const { x, y } = placeOf(to, part)
  // To her collar, and all around a foe.
  const top = foe ? y - to.height * 0.8 : y - to.height * 0.62
  const tight = Math.min(1, lift.steps / GRIP_STEPS)
  for (const bee of beesOf(run)) {
    if (bee.task !== "carry") continue
    const from = placeOf(bee, part)
    const aside = foe ? (from.x - x) * 0.55 : 0
    threads
      .moveTo(from.x, from.y - bee.height / 2)
      .lineTo(x + aside, top)
      .stroke({ color: INK, width: 7 * tight })
      .moveTo(from.x, from.y - bee.height / 2)
      .lineTo(x + aside, top)
      .stroke({ color: "#ffcf4a", width: 3.5 * tight })
  }
}

/** Where on a foe honey runs down, from its left to its right, and how far. */
const DRIPS = [
  { at: -0.62, long: 0.5 },
  { at: -0.16, long: 1 },
  { at: 0.3, long: 0.35 },
  { at: 0.7, long: 0.75 },
]

/**
 * Honey runs down whoever she has touched, and there is less of it all the time. It
 * stays on the edge of the head, so that the foe and its warning are seen as before.
 */
const drawHoney = (honey: Graphics, run: Run, time: number, part: number) => {
  honey.clear()
  const { knack } = run.hero
  if (knack?.of !== "beekeeper") return
  for (const foe of run.rooms[run.at].foes) {
    const left = ((knack.honey[foe.id] ?? 0) - time) / HONEY_STEPS
    if (left <= 0) continue
    const { x, y } = placeOf(foe, part)
    const half = Math.min(foe.width * 0.36, 110)
    const top = y - foe.height
    const deep = Math.min(44, foe.height * 0.42) * Math.min(1, left * 1.5)
    const drips = DRIPS.map(({ at, long }, i) => ({
      // The head is round.
      from: { x: x + at * half, y: top + at * at * 9 },
      to: top + at * at * 9 + deep * long + Math.sin(time * 0.07 + i * 2) * 2,
    }))
    const paint = (more: number, color: string) => {
      honey
        .moveTo(x - half, top + 9)
        .quadraticCurveTo(x, top - 9, x + half, top + 9)
        .stroke({ width: 5 + more, color, cap: "round" })
      for (const { from, to } of drips) {
        honey
          .moveTo(from.x, from.y)
          .lineTo(from.x, to)
          .stroke({ width: 4 + more, color, cap: "round" })
          .circle(from.x, to, 4.5 + more / 2)
          .fill({ color })
      }
    }
    paint(4, INK)
    paint(0, "#ffb52a")
    for (const { from, to } of drips) {
      honey.circle(from.x - 1.5, to - 1.5, 1.8).fill({ color: "#fff2b8" })
    }
  }
}

/**
 * When nobody is about and she stands still, they sit down on her hat in a row, and are
 * as quiet as she is. One step of hers, and they are all up again.
 */
const SITS = { after: 100, apart: 25, over: 116, settles: 0.045, wakes: 0.16 }

const isQuiet = (run: Run) => {
  const { hero, rooms, at } = run
  return (
    rooms[at].foes.length === 0 &&
    hero.isGrounded &&
    hero.move === "free" &&
    Math.abs(hero.vx) < 0.5 &&
    beesOf(run).every(({ task }) => task === "home")
  )
}

/** Where one of them is, as far as they have sat down by now. */
const onHat = (run: Run, bee: Bee, i: number, count: number, sat: number) => {
  const { hero } = run
  const row = i - (count - 1) / 2
  const x = hero.x + hero.facing * 4 + row * SITS.apart
  // The crown of the hat is round.
  const y = hero.y - SITS.over + row * row * 7
  const part = sat * sat * (3 - 2 * sat)
  return {
    ...bee,
    x: mix(bee.x, x, part),
    y: mix(bee.y, y, part),
    wasX: mix(bee.wasX, x, part),
    wasY: mix(bee.wasY, y, part),
    vx: sat > 0.9 ? 0 : bee.vx,
    vy: sat > 0.9 ? 0 : bee.vy,
  }
}

/** When the run is over they come and circle over their keeper. */
const LAST_CIRCLE = { x: 64, y: 16, above: 128, steps: 24 }

const STILL: Stroke & { age: number } = {
  way: "ahead",
  facing: 1,
  isBack: false,
  age: STROKE_STEPS,
}

export const beekeeper: KnackLook = {
  pictures: [body, wing, ...chandelierGlass],
  create(sparks) {
    const flying = new Container()
    const threads = new Graphics()
    const honey = new Graphics()
    const ribbon = new Graphics()
    /** Her last stroke, and how long ago it was. */
    let stroke = { ...STILL }
    const comb = new Graphics()
    const aim = new Graphics()
    const storm = new Graphics()
    const chandelier = createChandelier()
    const gauge = createGauge()
    const views: ReturnType<typeof createBeeView>[] = []
    /** Where they are once the rules have nothing more to say of them. */
    let after: Bee[] | null = null
    let isStill = false
    let quietSteps = 0
    /** How far they have sat down on her hat, from 0 to 1. */
    let sat = 0

    const show = ({ what, force, x, y }: GameEvent & { type: "knack" }) => {
      const at = { x, y }
      const honey = { colors: HONEY, speed: 6 }
      switch (what) {
        case "sting":
          sparks.burst(at, { count: 4, size: 16, life: 18, ...honey })
          return
        case "whistle":
          sparks.ring(at, 90, HONEY)
          return
        // Up with them all!
        case "called":
          sparks.ring(at, 110, HONEY)
          return
        // All of them at once, right through it.
        case "swoop":
          sparks.glow(at, 130 + force * 160, "#ffc42e")
          sparks.ring(at, 130 + force * 130, HONEY)
          sparks.crack(at, {
            way: Math.PI / 2,
            reach: 120 + force * 160,
            count: 9,
            colors: HONEY,
          })
          sparks.burst(at, { count: 20, size: 26, vy: -5, ...HONEYED })
          return
        // It is thick, and some of it flies on.
        case "honey":
          sparks.ring(at, 100, HONEY)
          sparks.crack(at, { reach: 90, colors: HONEY })
          sparks.burst(at, { count: 12, size: 22, vy: -3, ...HONEYED })
          return
        // They look about for her, and turn back.
        case "lost":
          sparks.burst(at, { count: 5, size: 11, life: 26, ...LOST })
          return
        case "send":
          sparks.burst(at, { count: 3, size: 14, life: 14, ...honey })
          return
        // They made a wall for her, and it is what she would have felt.
        case "guard":
          sparks.ring(at, 150, HONEY)
          sparks.crack(at, { reach: 110, colors: HONEY })
          return
        // They know who it was, and are off as one.
        case "roused":
          sparks.ring(at, 190, HONEY)
          sparks.burst(at, { count: 14, size: 22, ...honey, speed: 10 })
          return
        case "avenged":
          sparks.ring(at, 170, HONEY)
          sparks.crack(at, { reach: 170, colors: HONEY })
          sparks.burst(at, { count: 18, size: 26, vy: -4, ...HONEYED })
          return
        case "picked":
          sparks.ring(at, 60, HONEY)
          sparks.burst(at, { count: 5, size: 14, vy: -3, ...honey })
          return
        // The wax is hard at once, and gives way at once.
        case "hung":
        case "snapped":
          sparks.ring(at, 120, HONEY)
          sparks.burst(at, { count: 9, size: 18, vy: 2, ...honey })
          return
        case "lift":
        case "carry":
          sparks.ring(at, 110, HONEY)
          return
        case "fling":
          sparks.crack(at, { reach: 90, colors: HONEY })
          sparks.burst(at, { count: 10, size: 20, vy: -2, ...honey })
          return
        case "tired":
          sparks.burst(at, { count: 6, size: 14, vy: 3, ...honey })
          return
        case "crash":
          sparks.dust(at, { count: 14, size: 22, speed: 7 })
          sparks.ring({ x, y: y - 30 }, 130, HONEY)
          sparks.crack({ x, y: y - 20 }, { reach: 120, colors: HONEY })
      }
    }

    /** What is flung leaves honey behind it. */
    const trail = (run: Run) => {
      const { knack } = run.hero
      const flung = knack?.of === "beekeeper" ? knack.flung : null
      const foe = foeWith(run, flung?.foe)
      if (!foe) return
      const middle = { x: foe.x, y: foe.y - foe.height / 2 }
      const spread = foe.width * 0.3
      const drops = { colors: HONEY, speed: 1.5, size: 24, gravity: 0.08 }
      sparks.burst(middle, { count: 3, life: 18, spread, ...drops })
    }

    /** One sees from where to where those go that are cross. */
    const streak = (run: Run) => {
      const drops = { colors: HONEY, speed: 0.6, size: 15, life: 16 }
      for (const bee of beesOf(run)) {
        const isFast = bee.isCross || bee.task === "called"
        if (isFast) sparks.burst(bee, { count: 2, spread: 8, ...drops })
      }
    }

    return {
      behind: new Container({
        children: [comb, storm, chandelier.behind, threads],
      }),
      before: new Container({
        children: [chandelier.before, honey, ribbon, aim, flying],
      }),
      gauge: gauge.view,
      step(run) {
        const bees = beesOf(run)
        while (views.length < bees.length) {
          const one = createBeeView()
          views.push(one)
          flying.addChild(one.view)
        }
        for (const event of run.events) {
          if (event.type !== "knack") continue
          show(event)
          const { knack, swings } = run.hero
          if (event.what !== "point" || knack?.of !== "beekeeper") continue
          stroke = { ...knack.aim, isBack: swings % 2 === 0, age: -1 }
        }
        isStill = run.freeze > 0
        if (isStill) return
        stroke.age += 1
        quietSteps = isQuiet(run) ? quietSteps + 1 : 0
        sat =
          quietSteps > SITS.after
            ? Math.min(1, sat + SITS.settles)
            : Math.max(0, sat - SITS.wakes)
        trail(run)
        streak(run)
        if (!run.ending) return
        after = (after ?? bees).map((bee, i) => {
          const turn = run.step / LAST_CIRCLE.steps + (i / bees.length) * 6.283
          const { x, y } = bee
          const toX = run.hero.x + Math.cos(turn) * LAST_CIRCLE.x
          const toY =
            run.hero.y - LAST_CIRCLE.above + Math.sin(turn) * LAST_CIRCLE.y
          const next = { x: mix(x, toX, 0.08), y: mix(y, toY, 0.08) }
          const speed = { vx: next.x - x, vy: next.y - y }
          return { ...bee, ...next, ...speed, wasX: x, wasY: y, task: "home" }
        })
      },
      draw(run, alpha) {
        const part = isStill ? 1 : alpha
        const time = run.step + (isStill ? 0 : alpha)
        const bees = after ?? beesOf(run)
        bees.forEach((bee, i) => {
          const at =
            sat > 0 && !after ? onHat(run, bee, i, bees.length, sat) : bee
          views[i]?.draw(at, time + i * 7, part, sat)
        })
        drawThreads(threads, run, part)
        drawHoney(honey, run, time, part)
        const { x, y } = placeOf(run.hero, part)
        drawComb(comb, run, x, y)
        const age = Math.max(0, stroke.age) + (isStill ? 0 : alpha)
        drawStroke(ribbon, run, stroke, x, y, age)
        drawAim(aim, run, time)
        drawStorm(storm, run, time)
        chandelier.draw(run, time, part)
        gauge.draw(bees)
      },
    }
  },
}
