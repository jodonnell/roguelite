import { Container } from "pixi.js"
import { boxOf } from "@/src/sim/body"
import { reachOf } from "@/src/sim/heroes/knacks/doorward"
import {
  BANG_STEPS,
  CREAK_STEPS,
  SLAM_REACH,
} from "@/src/sim/heroes/knacks/door/slam"
import { MOST_TURNS } from "@/src/sim/heroes/knacks/door/wind"
import type { GameEvent } from "@/src/sim/events"
import { HATCH_HALF } from "@/src/sim/heroes/knacks/door/hatch"
import {
  isKept,
  RATTLE_STEPS,
  staysFor,
} from "@/src/sim/heroes/knacks/door/keep"
import { kindOfDoor } from "@/src/sim/heroes/knacks/door/kind"
import { PULL_REACH } from "@/src/sim/heroes/knacks/door/revolving"
import type { Door, Place } from "@/src/sim/heroes/knacks/door/door"
import type { Run } from "@/src/sim/state"
import { mix, placeOf } from "../../between"
import { line } from "../../glass/brush"
import { createHalo } from "../../glass/halo"
import type { Glass } from "../../glass/paintPart"
import { createPart } from "../../glass/part"
import { door as doorGlass, DOOR_UNDER } from "../doorward"
import { oval } from "../faces"
import { createHatch, hatchPictures } from "./doors/hatch"
import { createKeeping, keepingPictures } from "./doors/keeping"
import { createRevolving, revolvingPictures } from "./doors/revolving"
import { sill, SILL_HALF } from "./doors/sill"
import type { KnackLook } from "./look"

const COLORS = ["#4fdcb2", "#b8ffe8", "#ffcf4a", "#9a6ad8"]
const LIGHT = ["#fff2b8", "#ffd45a", "#ffffff"]
const DUST = ["#cfd6ff", "#9aa6e0"]

const RETURNED = { colors: COLORS, speed: 8 }

/** A lamp over the door for each turn of the key. */
const lamp: Glass = [
  { points: oval(0, 0, 14), colors: ["#fff2b8"], light: 1.9, outer: 4 },
]
/** Along the arch, from the middle of the door at the height of its spring. */
const LAMPS_AT = { y: -134, across: 60, up: 64 }
/** Where it stands it is larger than in his hands, so that one finds it among monsters. */
const SCALE = 0.82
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
    points: [0, 0, 0, -92, 24, -120, 62, -140, LONG, -148, LONG, 0],
    colors: ["#6a4a9c"],
    isSharp: true,
    outer: 5,
    painted: { deep: "#241050", high: "#c8a8ff", round: 10 },
  },
  {
    points: [9, -7, 9, -88, 30, -112, 64, -130, LONG - 9, -137, LONG - 9, -7],
    colors: ["#2c9c8c"],
    isSharp: true,
    light: 1.15,
    outer: 3.4,
    inner: 2.4,
    cut: (x) => Math.floor(x / 38),
    painted: { deep: "#1c2468", high: "#a8f4c0", round: 16 },
  },
  ...[-32, -88].map((y) => ({
    points: [0, y - 7, 78, y - 5, 92, y, 78, y + 5, 0, y + 7],
    colors: ["#e8b84a"],
    isSharp: true,
    outer: 3.2,
    painted: { deep: "#7a3a30", high: "#fff2a8" },
  })),
]
const archway = (size: number, foot = 0) =>
  [-34, 0, -34, -96, -24, -126, 0, -138, 24, -126, 34, -96, 34, 0].map(
    (at, i) => at * size + (i % 2 ? foot : 0),
  )
/** What is behind it, that wants out: one lit hall after the other. */
const beyond: Glass = [
  {
    points: archway(1),
    colors: ["#f08a2c"],
    light: 1.25,
    outer: 5,
    painted: { deep: "#a8386a", high: "#ffc45a", round: 12 },
  },
  {
    points: archway(0.74, -6),
    colors: ["#ffc04a"],
    light: 1.45,
    outer: 3,
    painted: { deep: "#f0803a", high: "#ffe890", round: 9 },
  },
  {
    points: archway(0.44, -14),
    colors: ["#fff0b0"],
    light: 1.8,
    outer: 2.4,
    painted: { deep: "#ffc45a", high: "#fffbe0", round: 8 },
  },
]

/** How far the leaves are open after so many steps: from -1, shut, to 1. */
const openAt = (steps: number) => {
  if (steps < CREAK_STEPS) {
    const part = Math.max(0, steps / CREAK_STEPS)
    return -1 + part * 0.5 + Math.sin(steps * 2.4) * 0.05 * part
  }
  const since = steps - CREAK_STEPS
  if (since < STAYS) return Math.min(1, 0.85 + since * 0.1)
  // Shut again, and once more a little, as doors do that were slammed.
  const shuts = (since - STAYS) / 8
  if (shuts < 1) return 1 - 2 * shuts ** 1.8
  return -1 + Math.max(0, Math.sin((shuts - 1) * Math.PI * 1.7)) * 0.16
}
/** For so long the leaves stay where they hit, so that one sees how far that was. */
const STAYS = BANG_STEPS + 3

/** On its way to him they flap, as if it had wings. */
const flapAt = (steps: number) => {
  const shuts = Math.max(0, 1 - steps / 7)
  return shuts + (1 - shuts) * (0.3 + Math.sin(steps * 0.62) * 0.2)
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
    draw(open: number) {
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
    if (isKept(run, foe)) return false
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

/** Where a turn of the key is seen: over the door, or before the hatch. */
const lampAt = (i: number, kind: ReturnType<typeof kindOfDoor>) => {
  if (kind === "hatch") return [(i - (MOST_TURNS - 1) / 2) * 52, 0] as const
  const turn = Math.PI * (1 - (i + 0.5) / MOST_TURNS)
  const { across, up, y } = LAMPS_AT
  return [Math.cos(turn) * across, y - Math.sin(turn) * up] as const
}

/** From here on it is out of sight, to a side and up or down. */
const FAR = { aside: 960, up: 500 }
/** So far from his middle its lamp then shows him the way to it. */
const POINTS_FROM = 104

/** For so many steps the door that he burst out of is still seen. */
const FLUNG_STEPS = 16

/** As he bursts out, the leaves fly open as far as they throw whoever is there. */
const createFlung = () => {
  const leaves = createLeaves()
  leaves.view.visible = false
  let age = FLUNG_STEPS
  return {
    view: leaves.view,
    begin({ x, y }: Place, reach: number) {
      age = 0
      leaves.view.position.set(x, y)
      const wide = reach / SLAM_REACH
      leaves.view.scale.set(wide, 1 + (wide - 1) * 0.5)
    },
    end() {
      age = FLUNG_STEPS
    },
    step() {
      age += 1
    },
    draw(alpha: number) {
      const part = (age + alpha) / FLUNG_STEPS
      leaves.view.visible = part < 1
      if (part >= 1) return
      leaves.draw(Math.min(1, 0.7 + part * 1.6))
      leaves.view.alpha = Math.min(1, 2 * (1 - part))
    },
  }
}

/** Tells him where his door is, if he can't see it: he slams it from anywhere. */
const createPointer = () => {
  const view = createLamp()
  return {
    view,
    draw(run: Run, alpha: number) {
      const door = doorOf(run)
      const { x, y } = placeOf(run.hero, alpha)
      const [aside, up] = door ? [door.x - x, door.y - y] : [0, 0]
      view.visible = Math.abs(aside) > FAR.aside || Math.abs(up) > FAR.up
      if (!view.visible) return
      const way = Math.atan2(up, aside)
      const bob = POINTS_FROM + Math.sin((run.step + alpha) * 0.12) * 6
      view.position.set(x + Math.cos(way) * bob, y - 65 + Math.sin(way) * bob)
    },
  }
}

/** How far it leans into the way that it flies. */
const LEANS_BY = 0.014

const createDoor = () => {
  const halo = createHalo(doorGlass)
  halo.tint = "#8affdc"
  const upright = new Container({
    children: [new Container({ children: [halo] }), createPart(doorGlass).view],
  })
  upright.rotation = -Math.PI / 2
  upright.y = -DOOR_UNDER
  const lamps = Array.from({ length: MOST_TURNS }, createLamp)
  const leaves = createLeaves()
  const hatch = createHatch()
  const revolving = createRevolving()
  const keeping = createKeeping()
  const others = [hatch, revolving, keeping].map((one) => one.view)
  for (const one of others) one.scale.set(1 / SCALE)
  const reach = createPart(sill).view
  const view = new Container({
    children: [reach, upright, leaves.view, ...others, ...lamps],
  })
  view.visible = false

  /** Where it was before the last step, and where it is. */
  let from = { x: 0, y: 0 }
  let to = from
  let tilt = 0

  const drawKeeping = ({ hero }: Run, time: number, wound: number) => {
    if (hero.knack?.of !== "doorward" || !hero.knack.door) return
    const { kept, door } = hero.knack
    const isCross = kept.length > 0 && staysFor(hero.knack) < RATTLE_STEPS
    const rage = isCross ? 1.2 - staysFor(hero.knack) / RATTLE_STEPS : 0
    const towards = Math.sign(hero.x - door.x)
    keeping.draw(kept.length, { time, towards, rage }, wound)
  }

  return {
    view,
    step(run: Run) {
      const door = doorOf(run)
      from = to
      if (door) to = { x: door.x, y: door.y }
      // It is another one, or was set down anew.
      if (!door || door.age < 2) from = to
      const isFlying = !!door?.comes && kindOfDoor(run) !== "hatch"
      const speed = isFlying ? to.x - from.x : 0
      tilt += (speed * LEANS_BY - tilt) * 0.35
    },
    draw(run: Run, alpha: number, flare: number) {
      const door = doorOf(run)
      view.visible = door !== null
      if (!door) return
      const { turns, slam, comes } = door
      const x = mix(from.x, to.x, alpha)
      const y = mix(from.y, to.y, alpha)
      const kind = kindOfDoor(run)
      const hasLeaves = kind === "plain" || kind === "keeping"
      upright.visible = !slam && !comes && kind === "plain"
      leaves.view.visible = !!(slam ?? comes) && hasLeaves
      hatch.view.visible = kind === "hatch"
      revolving.view.visible = kind === "revolving"
      keeping.view.visible = kind === "keeping" && !slam && !comes
      leaves.view.scale.set(1 / SCALE)
      if (slam) leaves.draw(openAt(slam.steps + alpha))
      else if (comes) leaves.draw(flapAt(comes.steps + alpha))
      const time = run.step + alpha
      const wound = turns / MOST_TURNS
      const steps = slam ? slam.steps + alpha : -1
      if (kind === "hatch") hatch.draw(steps, wound)
      if (kind === "revolving") revolving.draw(steps, slam?.spins ?? 0, wound)
      if (kind === "keeping") drawKeeping(run, time, wound)
      // As long as it creaks, one sees whom it will get.
      const creaks = slam ? Math.min(1, steps / CREAK_STEPS) : 0
      const isWarning = creaks > 0 && steps < CREAK_STEPS + 2
      reach.visible = isWarning
      reach.alpha = 0.35 + creaks * 0.6
      const far = kind === "hatch" ? HATCH_HALF : SLAM_REACH
      reach.scale.set(((far / SILL_HALF) * creaks ** 0.5) / SCALE, 1 / SCALE)
      view.position.set(x, y)
      // Whatever is behind it wants out, more and more.
      view.rotation = tilt + Math.sin(time * 0.9) * 0.022 * wound ** 1.5
      // A hatch is too low to hide anybody.
      const isThin = kind !== "hatch" && isBefore(run, door)
      const pop = Math.max(0, 1 - (door.age + alpha) / POP_STEPS)
      // It draws itself up before it bangs, and is wide then.
      const bangs = slam && hasLeaves ? steps - CREAK_STEPS : -CREAK_STEPS
      const rears = bangs < 0 ? Math.max(0, 1 + bangs / 9) ** 2 : 0
      const jolts = bangs < 0 ? 0 : Math.max(0, 1 - bangs / 9)
      view.scale.set(
        SCALE * (1 + pop * 0.22 - rears * 0.16),
        SCALE * (1 - pop * 0.2 + rears * 0.14 - jolts * 0.08),
      )
      view.alpha = mix(view.alpha, isThin ? THIN : 1, 0.25)
      halo.tint = turns === MOST_TURNS ? "#ffd45a" : "#8affdc"
      halo.alpha =
        0.3 + wound * 0.45 + Math.sin(time * 0.11) * 0.1 + flare * 0.5
      lamps.forEach((one, i) => {
        one.visible = i < turns
        const [x, y] = lampAt(i, kind)
        one.position.set(x, y)
        const isNew = i === turns - 1
        const grows = flare * (isNew || turns === MOST_TURNS ? 0.9 : 0)
        one.scale.set((kind === "hatch" ? 0.7 : 1) * (1 + grows))
      })
    },
  }
}

/** A lamp for each turn. They are faint while he has the door himself. */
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
  pictures: [
    lamp,
    doorway,
    sledge,
    leaf,
    beyond,
    sill,
    ...hatchPictures,
    ...revolvingPictures,
    ...keepingPictures,
  ],
  create(sparks) {
    const door = createDoor()
    const flung = createFlung()
    const gauge = createGauge()
    const way = createPart(doorway).view
    way.visible = false
    const pointer = createPointer()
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
            sparks.dust(end, { count: 9, size: 24, speed: 8 })
            // Where the edge of each leaf hits, the air cracks from top to bottom.
            const edge = { x: end.x, y: y - 70 }
            sparks.crack(edge, { reach: 95, colors: LIGHT })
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
        case "spin":
          flare = 1
          sparks.dust({ x, y }, { count: 5, size: 16, speed: 7 })
          for (const side of [-1, 1]) {
            const from = { x: x + side * PULL_REACH * 0.9, y: y - 60 }
            // The draught, with all that lay about there.
            const wind = { vx: -side * 13, vy: -1, speed: 3, gravity: 0 }
            sparks.burst(from, { count: 10, size: 28, colors: COLORS, ...wind })
          }
          return
        case "come":
          flare = 1
          sparks.dust({ x, y }, { count: 8, size: 20, speed: 7 })
          return
        // It sets its foot down, and there it stands.
        case "stand":
          flare = 1
          sparks.dust({ x, y }, { count: 9, size: 20, speed: 6 })
          sparks.ring(middle, 74, COLORS)
          return
        // There it is, under him, and down he goes.
        case "under":
          sparks.ring({ x, y }, 90, COLORS)
          sparks.burst({ x, y }, { count: 8, size: 20, vy: -5, ...RETURNED })
          return
        case "return":
          sparks.crack({ x, y }, { reach: 80, colors: LIGHT })
          sparks.burst({ x, y }, { count: 8, size: 22, ...RETURNED })
          return
        case "clap":
          sparks.crack({ x, y: y - 16 }, { reach: 90, colors: LIGHT })
          sparks.dust({ x, y }, { count: 12, size: 22, speed: 8 })
          return
        case "cork":
          sparks.crack({ x, y }, { reach: 110, colors: LIGHT })
          sparks.burst({ x, y }, { count: 10, size: 24, ...RETURNED })
          return
        case "shove":
          flare = 1
          sparks.dust({ x, y }, { count: 9, size: 18, speed: 6 })
          return
        case "fling":
          sparks.dust({ x, y }, { count: 9, size: 20, speed: 8 })
          return
        case "thud":
          sparks.crack({ x, y }, { reach: 70, colors: LIGHT })
          sparks.dust({ x, y }, { count: 12, size: 22, speed: 8 })
          return
        case "lock":
          gone = { x, y, age: 0 }
          sparks.burst(middle, { count: 9, size: 18, colors: COLORS, speed: 6 })
          return
        case "rattle":
          flare = 1
          sparks.dust({ x, y }, { count: 4, size: 12, speed: 4 })
          return
        case "break":
          flare = 1
          sparks.ring(middle, 130, COLORS)
          sparks.burst(middle, {
            count: 14,
            size: 26,
            colors: COLORS,
            speed: 9,
          })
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
      flung.begin({ x, y }, reach)
      sparks.dust({ x: x - reach, y }, { count: 3 + turns * 2, size: 22 })
      sparks.dust({ x: x + reach, y }, { count: 3 + turns * 2, size: 22 })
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
      behind: new Container({ children: [way, flung.view, door.view] }),
      before: new Container({ children: [runner, pointer.view] }),
      gauge: gauge.view,
      step(run) {
        for (const event of run.events) {
          if (event.type === "knack") show(event)
          if (event.type !== "room") continue
          gone = null
          flung.end()
        }
        isStill = run.freeze > 0
        if (isStill) return
        door.step(run)
        flung.step()
        const coming = doorOf(run)
        if (coming?.comes) {
          const way = Math.sign(run.hero.x - coming.x)
          // All that it drags along on its way through the air.
          const wake = { vx: -way * 5, vy: 0, speed: 3, gravity: 0 }
          const at = { x: coming.x - way * 40, y: coming.y - 60 }
          sparks.burst(at, { count: 2, size: 24, colors: COLORS, ...wake })
          sparks.dust(
            { x: at.x, y: coming.y },
            { count: 1, size: 16, speed: 3 },
          )
        }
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
        flung.draw(part)
        pointer.draw(run, part)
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
