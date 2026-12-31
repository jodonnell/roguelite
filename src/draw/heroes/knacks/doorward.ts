import { Container } from "pixi.js"
import { boxOf } from "@/src/sim/body"
import { reachOf } from "@/src/sim/heroes/knacks/doorward"
import {
  BANG_STEPS,
  CREAK_STEPS,
  MOST_TURNS,
  SLAM_REACH,
} from "@/src/sim/heroes/knacks/door/slam"
import type { GameEvent } from "@/src/sim/events"
import type { Door } from "@/src/sim/heroes/knacks/door/door"
import type { Run } from "@/src/sim/state"
import { mix, placeOf } from "../../between"
import { line } from "../../glass/brush"
import { createHalo } from "../../glass/halo"
import type { Glass } from "../../glass/paintPart"
import { createPart } from "../../glass/part"
import { door as doorGlass, DOOR_UNDER } from "../doorward"
import { oval } from "../faces"
import type { KnackLook } from "./look"

const COLORS = ["#4fdcb2", "#b8ffe8", "#ffcf4a", "#9a6ad8"]
const LIGHT = ["#fff2b8", "#ffd45a", "#ffffff"]
const DUST = ["#cfd6ff", "#9aa6e0"]

/** A lamp over the door for each turn of the key. */
const lamp: Glass = [
  { points: oval(0, 0, 11), colors: ["#fff2b8"], light: 1.9, outer: 4 },
]
/** Along the arch, from the middle of the door at the height of its spring. */
const LAMPS_AT = { y: -134, across: 54, up: 54 }
const SCALE = 0.7
const POP_STEPS = 8
/** What is left of him where he was, for so long: a way out that closes. */
const GONE_STEPS = 13
const doorway: Glass = [
  {
    points: [-34, 0, -34, -84, -24, -112, 0, -124, 24, -112, 34, -84, 34, 0],
    colors: ["#1b2a4a"],
    light: 0.8,
    outer: 5,
  },
  {
    points: [-18, 0, -18, -80, 0, -100, 18, -80, 18, 0],
    colors: ["#5fcfae"],
    light: 1.15,
    outer: 0,
  },
]
/** From the middle of the door to its hinges on either side. */
const HINGE = 34
/** One of two leaves, from its hinge at 0, 0 out to where it hits. */
const LONG = SLAM_REACH - HINGE
const leaf: Glass = [
  {
    points: [0, 0, 0, -84, 24, -108, 62, -124, LONG, -130, LONG, 0],
    colors: ["#6a4a9c"],
    isSharp: true,
    outer: 5,
    painted: { deep: "#241050", high: "#c8a8ff", round: 10 },
  },
  {
    points: [9, -7, 9, -80, 30, -100, 64, -114, LONG - 9, -119, LONG - 9, -7],
    colors: ["#2c9c8c"],
    isSharp: true,
    light: 1.15,
    outer: 3.4,
    inner: 2.4,
    cut: (x) => Math.floor(x / 38),
    painted: { deep: "#1c2468", high: "#a8f4c0", round: 16 },
  },
  ...[-30, -78].map((y) => ({
    points: [0, y - 6, 74, y - 4, 86, y, 74, y + 4, 0, y + 6],
    colors: ["#e8b84a"],
    isSharp: true,
    outer: 3.2,
    painted: { deep: "#7a3a30", high: "#fff2a8" },
  })),
]
/** What is behind it, that wants out. */
const beyond: Glass = [
  {
    points: [-34, 0, -34, -84, -24, -112, 0, -124, 24, -112, 34, -84, 34, 0],
    colors: ["#ffe9a0"],
    light: 1.8,
    outer: 5,
    painted: { deep: "#ffae4a", high: "#fffbe0", round: 20 },
  },
]

/** How far the leaves are open after so many steps: from -1, shut, to 1. */
const openAt = (steps: number) => {
  if (steps < CREAK_STEPS) {
    const part = Math.max(0, steps / CREAK_STEPS)
    return -1 + part * 0.5 + Math.sin(steps * 2.4) * 0.05 * part
  }
  const since = steps - CREAK_STEPS
  if (since < BANG_STEPS) return Math.min(1, 0.85 + since * 0.1)
  return 1 - 2 * Math.min(1, (since - BANG_STEPS) / 12) ** 1.6
}

const createLeaves = () => {
  const halo = createHalo(beyond, 30)
  halo.tint = "#ffd45a"
  const light = new Container({ children: [halo, createPart(beyond).view] })
  const leaves = [-1, 1].map((side) => {
    const one = createPart(leaf).view
    one.x = side * HINGE
    return { side, one }
  })
  const view = new Container({
    children: [light, ...leaves.map(({ one }) => one)],
  })
  return {
    view,
    draw(steps: number) {
      const open = openAt(steps)
      for (const { side, one } of leaves) {
        // Shut, each covers half of the way: open, it gets as far as it hits.
        const wide = open < 0 ? (open * HINGE) / LONG : open
        one.scale.x = side * (Math.abs(wide) < 0.03 ? 0.03 : wide)
        one.skew.y = side * (1 - Math.abs(open)) * 0.12
      }
      halo.alpha = 0.4 + (open + 1) * 0.5
    },
  }
}

/** So much is left of the door when a foe is behind it. */
const THIN = 0.45

const doorOf = ({ hero }: Run): Door | null =>
  hero.knack?.of === "doorward" ? hero.knack.door : null

const isBefore = (run: Run, { x, y }: Door): boolean =>
  run.rooms[run.at].foes.some((foe) => {
    const { left, right, top, bottom } = boxOf(foe)
    return left < x + 38 && right > x - 38 && top < y && bottom > y - 132
  })

const createLamp = () => {
  const view = new Container({
    children: [createHalo(lamp, 16), createPart(lamp).view],
  })
  view.children[0].tint = "#ffd45a"
  return view
}

const isRiding = ({ hero }: Run) =>
  hero.knack?.of === "doorward" && !!hero.knack.ride

const createDoor = () => {
  const halo = createHalo(doorGlass)
  halo.tint = "#8affdc"
  const upright = new Container({
    children: [new Container({ children: [halo] }), createPart(doorGlass).view],
  })
  upright.rotation = -Math.PI / 2
  upright.y = -DOOR_UNDER
  const lamps = Array.from({ length: MOST_TURNS }, (_, i) => {
    const one = createLamp()
    const turn = Math.PI * (1 - (i + 0.5) / MOST_TURNS)
    one.position.set(
      Math.cos(turn) * LAMPS_AT.across,
      LAMPS_AT.y - Math.sin(turn) * LAMPS_AT.up,
    )
    return one
  })
  const leaves = createLeaves()
  const view = new Container({ children: [upright, leaves.view, ...lamps] })
  view.visible = false

  return {
    view,
    draw(run: Run, alpha: number, flare: number) {
      const door = doorOf(run)
      view.visible = door !== null
      if (!door) return
      const { x, y, turns, slam } = door
      upright.visible = !slam
      leaves.view.visible = slam !== null
      leaves.view.scale.set(1 / SCALE)
      if (slam) leaves.draw(slam.steps + alpha)
      const time = run.step + alpha
      const wound = turns / MOST_TURNS
      view.position.set(x, y)
      // Whatever is behind it wants out, more and more.
      view.rotation = Math.sin(time * 0.9) * 0.022 * wound ** 1.5
      const pop = Math.max(0, 1 - (door.age + alpha) / POP_STEPS)
      view.scale.set(SCALE * (1 + pop * 0.22), SCALE * (1 - pop * 0.2))
      view.alpha = mix(view.alpha, isBefore(run, door) ? THIN : 1, 0.25)
      halo.alpha =
        0.3 + wound * 0.45 + Math.sin(time * 0.11) * 0.1 + flare * 0.5
      lamps.forEach((one, i) => {
        one.visible = i < turns
        const isNew = i === turns - 1
        one.scale.set(1 + flare * (isNew || turns === MOST_TURNS ? 0.9 : 0))
      })
    },
  }
}

/** Five lamps for five turns. They are faint while he has the door himself. */
const createGauge = () => {
  const view = new Container()
  const lamps = Array.from({ length: MOST_TURNS }, (_, i) => {
    const one = view.addChild(createPart(lamp).view)
    // Along an arch, as over the door itself.
    const turn = Math.PI * (1 - (i + 0.5) / MOST_TURNS)
    one.position.set(Math.cos(turn) * 40, 16 - Math.sin(turn) * 34)
    one.scale.set(1.05)
    return one
  })
  return {
    view,
    draw(door: Door | null) {
      view.alpha = door ? 1 : 0.55
      lamps.forEach((one, i) => {
        one.tint = door && i < door.turns ? 0xffffff : 0x6a6690
      })
    },
  }
}

/** The door from its edge, on its way over the floor. */
const sledge: Glass = [
  {
    points: [-98, -9, 88, -11, 104, -19, 108, -14, 96, 2, -98, 2],
    colors: ["#6a4a9c"],
    isSharp: true,
    outer: 4.5,
    painted: {
      deep: "#241050",
      high: "#c8a8ff",
      strokes: [line([-94, -4, 90, -5], 3, { paint: "#2c9c8c" })],
    },
  },
  ...[-58, 30].map((x) => ({
    points: [x - 9, -13, x + 9, -13, x + 9, 3, x - 9, 3],
    colors: ["#e8b84a"],
    isSharp: true,
    outer: 3.4,
    painted: { deep: "#7a3a30", high: "#fff2a8" },
  })),
]

export const doorward: KnackLook = {
  pictures: [lamp, doorway, sledge, leaf, beyond],
  create(sparks) {
    const door = createDoor()
    const gauge = createGauge()
    const way = createPart(doorway).view
    way.visible = false
    const runner = createPart(sledge).view
    runner.visible = false
    /** How far it is tilted, by the ground or the air under it. */
    let tilt = 0
    let isStill = false
    let gone: { x: number; y: number; age: number } | null = null
    /** How much the door lights up, after what has just been done to it. */
    let flare = 0

    const show = ({ x, y, what }: GameEvent & { type: "knack" }) => {
      const middle = { x, y: y - 65 }
      const dust = { colors: DUST, speed: 6, gravity: -0.03, life: 22 }
      const [name, much] = what.split(" ")
      const turns = Number(much)
      switch (name) {
        case "set":
          sparks.burst({ x, y }, { count: 8, size: 14, ...dust })
          sparks.ring(middle, 80, COLORS)
          return
        case "leave":
          // The dark behind a door, for a moment, where he was.
          gone = { x, y, age: 0 }
          sparks.burst(middle, { count: 10, size: 18, ...dust })
          return
        case "knock":
          sparks.burst(middle, { count: 8, size: 20, colors: COLORS, speed: 7 })
          flare = 1
          return
        case "slam":
          flare = 1
          sparks.glow(middle, SLAM_REACH, "#ffd45a")
          for (const side of [-1, 1]) {
            const end = { x: x + side * SLAM_REACH, y }
            const gust = { vx: side * 9, vy: -3, speed: 5, headStart: 3 }
            sparks.dust(end, { count: 6, size: 20, speed: 7 })
            sparks.burst(
              { x: end.x - side * 20, y: y - 70 },
              { count: 7, size: 22, colors: LIGHT, ...gust },
            )
          }
          return
        case "creak":
          flare = 1
          sparks.dust({ x, y }, { count: 5, size: 14, speed: 4 })
          return
        // The dark of a doorway, where they go in and where they come out.
        case "let":
          if (much === "in") gone = { x, y, age: 0 }
          else {
            sparks.ring(middle, 90, COLORS)
            sparks.burst(middle, { count: 8, size: 20, ...dust })
          }
          return
        case "back":
          sparks.burst(
            { x, y },
            { count: 9, size: 20, colors: COLORS, speed: 7 },
          )
          sparks.ring({ x, y }, 70, COLORS)
          return
        case "sledge":
          sparks.dust({ x, y }, { count: 8, size: 18, speed: 6 })
          return
        case "bowl":
          sparks.crack(middle, { reach: 100, colors: LIGHT })
          sparks.dust({ x, y }, { count: 8, size: 20, speed: 8 })
          return
        case "bump":
          sparks.dust({ x, y }, { count: 14, size: 24, speed: 8 })
          return
        case "turn":
          flare = 1
          if (turns === MOST_TURNS) sparks.ring(middle, 120, LIGHT)
          return
        case "unwind":
          sparks.burst(
            { x, y: y - 130 },
            { count: turns * 3, colors: LIGHT, vy: -5, speed: 6, size: 18 },
          )
          return
      }
      const reach = reachOf(turns)
      sparks.ring(middle, reach, COLORS)
      sparks.glow(middle, reach * 0.8, "#8affdc")
      for (const vx of [-14, 14]) {
        sparks.burst(middle, {
          count: 8 + turns * 2,
          colors: COLORS,
          vx,
          vy: -4,
          speed: 9,
          size: 32,
          headStart: 5,
        })
      }
    }

    return {
      behind: new Container({ children: [way, door.view] }),
      before: runner,
      gauge: gauge.view,
      step(run) {
        for (const event of run.events) {
          if (event.type === "knack") show(event)
          if (event.type !== "room") continue
          gone = null
        }
        isStill = run.freeze > 0
        if (isStill) return
        flare *= 0.86
        const { hero } = run
        if (isRiding(run) && hero.isGrounded) {
          const under = { x: hero.x - hero.facing * 60, y: hero.y }
          sparks.dust(under, { count: 1, size: 16, speed: 4 })
          sparks.burst(under, {
            count: 2,
            colors: LIGHT,
            vx: -hero.facing * 7,
            vy: -4,
            speed: 3,
            size: 12,
          })
        }
        if (gone) gone.age += 1
      },
      draw(run, alpha) {
        const part = isStill ? 0 : alpha
        door.draw(run, part, flare)
        const { hero } = run
        runner.visible = isRiding(run)
        if (runner.visible) {
          const { x, y } = placeOf(hero, part)
          const air = Math.atan2(hero.vy, Math.abs(hero.vx) + 1) * 0.5
          const ground = Math.atan(hero.tilt * hero.facing)
          tilt += ((hero.isGrounded ? ground : air) - tilt) * 0.2
          runner.position.set(x, y - 2)
          runner.scale.set(hero.facing * SCALE, SCALE)
          runner.rotation = hero.facing * tilt
        }
        const left = gone ? 1 - (gone.age + part) / GONE_STEPS : 0
        way.visible = left > 0
        if (gone) way.position.set(gone.x, gone.y)
        // It closes from both sides.
        way.scale.set(Math.max(0, left) ** 0.7, 1)
        gauge.draw(doorOf(run))
      },
    }
  },
}
