import { Container, Graphics, type PointData } from "pixi.js"
import {
  type FoxgloveKnack,
  HOLD_STEPS,
  LANTERN,
  MOST_FLOWERS,
  SWAP_STEPS,
} from "@/src/sim/heroes/knacks/foxglove"
import {
  boxOfFlower,
  type Flower,
  heartOf,
  mouthOf,
} from "@/src/sim/heroes/knacks/garden/flower"
import { wayToGo } from "@/src/sim/heroes/knacks/garden/bolts"
import { wayOfLight } from "@/src/sim/heroes/styles/foxglove"
import { isStoneAt } from "@/src/sim/grid"
import { ownStats } from "@/src/sim/heirs"
import type { GameEvent } from "@/src/sim/events"
import type { Foe } from "@/src/sim/foes/foe"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { mix, placeOf } from "../../between"
import { createPart } from "../../glass/part"
import { INK } from "../../look"
import { createSpring } from "../../spring"
import {
  bell,
  boot,
  fist,
  fly,
  flyWing,
  GLOW,
  hand,
  leaves,
  PETAL,
  seed as seedGlass,
  stalk as stalkGlass,
  STALK,
} from "./foxgloveGlass"
import { createBlooms } from "./foxgloveBloom"
import { createLights } from "./foxgloveLights"
import { createSwarm } from "./foxgloveSwarm"
import { createGlowing } from "./glowing"
import type { KnackLook, KnackView } from "./look"
import type { Sparks } from "../../sparks/sparks"

/** Flowers are painted larger than they are, as heroes are. */
const SCALE = 0.8
const LIGHT = [GLOW, "#f4ffd0", "#b4f548"]
const POLLEN = ["#ffe08a", "#fff0c8"]

const gardenOf = ({ hero }: Run): FoxgloveKnack | null =>
  hero.knack?.of === "foxglove" ? hero.knack : null

/** So long her flowers wave once a room is won. */
const CHEERS = 120
/** So long a slap is, with the whole arm behind it. */
const SLAPS = 16

/**
 * In a fight her garden stands in the dusk, as the eye belongs to her and the foes. A
 * flower that is open, or that a light would meet, is out of it by this much.
 */
const DUSK = [0.84, 0.74, 0.78]
const AWAKE = 0.62
const tintOf = (dusk: number) =>
  DUSK.reduce(
    (tint, left) => tint * 256 + Math.round(255 * (1 - (1 - left) * dusk)),
    0,
  )

const createFlower = () => {
  const root = createPart(leaves).view
  const boots = [createPart(boot).view, createPart(boot).view]
  const aura = new Graphics()
    .circle(0, -30, 56)
    .fill({ color: GLOW, alpha: 0.13 })
    .circle(0, -30, 40)
    .fill({ color: GLOW, alpha: 0.2 })
  const stem = createPart(stalkGlass).view
  const bells = [createPart(bell).view, createPart(bell).view]
  const shut = createPart(fist).view
  const opened = createGlowing(hand, PETAL[0], 0.5)
  const head = new Container({ children: [aura, shut, opened.view] })
  const upper = new Container({ children: [...bells, stem, head] })
  const view = new Container({
    children: [boots[0], upper, root, boots[1]],
  })
  /** How far it is out of the ground, and how it bends aside. */
  const grown = createSpring(0, { stiffness: 0.22, damping: 0.74 })
  const bent = createSpring(0, { stiffness: 0.16, damping: 0.86 })
  const spread = createSpring(0, { stiffness: 0.3, damping: 0.68 })
  /** It looks up while a light that is thrown now would fly through it. */
  const awake = createSpring(0, { stiffness: 0.24, damping: 0.72 })
  let was = { grown: 0, bent: 0, spread: 0, awake: 0 }
  let [here, before]: (PointData | null)[] = [null, null]
  /** How far it has walked in its boots, if it has any. */
  let walked = 0
  let isShod = false
  /** For how many more steps it waves, and how far its hand is turned by that. */
  let cheer = 0
  let [wave, waved] = [0, 0]
  const cheers = () => Math.sin(cheer * 0.34) * 0.5
  /** For how many more steps it slaps somebody, and how far that is by now. */
  let slap = 0
  let [arm, armWas] = [0, 0]
  let time = Math.random() * 100
  let reach: PointData | null = null

  return {
    view,
    kick: (by: number) => bent.kick(by),
    /** It waves at her with its whole hand. */
    wave() {
      cheer = CHEERS
      grown.kick(0.25)
    },
    /** It gives somebody the flat of its hand. */
    slap() {
      slap = SLAPS
      grown.kick(0.3)
    },
    /** It ducks, and springs up again. */
    press: () => grown.kick(-0.5),
    step(
      flower: Flower,
      held: Foe | undefined,
      {
        isNext,
        isInWay,
        hasBoots,
        carrier,
      }: Readonly<
        Record<"isNext" | "isInWay" | "hasBoots", boolean> & {
          carrier: Foe | undefined
        }
      >,
    ) {
      time += 1
      was = {
        grown: grown.now(),
        bent: bent.now(),
        spread: spread.now(),
        awake: awake.now(),
      }
      awake.step(isInWay ? 1 : 0)
      before = here
      here = { x: flower.x, y: flower.y }
      isShod = hasBoots && !flower.on
      if (before) {
        const [x, y] = [here.x - before.x, here.y - before.y]
        const gone = x * -flower.upY + y * flower.upX
        walked += gone
        // It leans the way that it goes.
        if (isShod && gone !== 0) bent.kick(Math.sign(gone) * 0.012)
      }
      grown.step(1)
      // It holds on to its foe, which tugs at it.
      reach = held ? { x: held.x, y: held.y - held.height / 2 } : null
      let target =
        Math.sin(time * 0.045) * 0.05 + (isNext && !isInWay ? 0.38 : 0)
      // On somebody's back it is small, and leans away from the face.
      if (carrier) target -= carrier.facing * 0.7
      if (reach && !carrier) {
        const across = reach.x - flower.x
        const along = reach.y - flower.y
        const aside = -across * flower.upY + along * flower.upX
        const up = across * flower.upX + along * flower.upY
        const left = flower.holdSteps / HOLD_STEPS
        const tug = Math.sin(time * 0.9) * (0.05 + 0.1 * (1 - left))
        target = Math.atan2(aside, Math.max(60, up)) * 0.5 + tug
      }
      bent.step(target)
      cheer = Math.max(0, cheer - 1)
      waved = wave
      wave = Math.min(1, cheer / 14, (CHEERS - cheer) / 10) * cheers()
      slap = Math.max(0, slap - 1)
      armWas = arm
      // It hits at once, and comes back slowly.
      arm = slap === 0 ? 0 : (slap / SLAPS) ** 1.5
      const isSpread = (flower.isOpen && !reach) || cheer > 0 || slap > 0
      spread.step(isSpread ? 1 : 0)
    },
    /** `dusk` is how much of a fight there is around it, from 0 to 1. */
    draw(flower: Flower, alpha: number, dusk: number) {
      const high = mix(was.grown, grown.now(), alpha)
      const bend = mix(was.bent, bent.now(), alpha)
      const open = mix(was.spread, spread.now(), alpha)
      const eager = mix(was.awake, awake.now(), alpha)
      const hit = mix(armWas, arm, alpha)
      const now = here ?? flower
      const last = before ?? now
      view.position.set(mix(last.x, now.x, alpha), mix(last.y, now.y, alpha))
      // One boot after the other, with a hop in between.
      const stride = walked * 0.085
      const hop = isShod ? Math.abs(Math.sin(stride)) * 9 : 0
      root.visible = !isShod && !flower.on
      boots.forEach((one, i) => {
        one.visible = isShod
        const phase = stride + i * Math.PI
        const lift = Math.max(0, Math.cos(phase)) * (walked === 0 ? 0 : 1)
        one.position.set(
          (i === 0 ? -13 : 13) + Math.sin(phase) * 13,
          -lift * 14,
        )
        one.rotation = -lift * 0.35
      })
      const tallBoots = isShod ? 26 : 0
      upper.position.set(0, -tallBoots - hop)
      aura.alpha = Math.max(0, eager) * (0.8 + Math.sin(time * 0.16) * 0.2)
      view.tint = tintOf(
        dusk * (1 - AWAKE * Math.max(0, Math.min(1, open + eager + hit))),
      )
      view.rotation = Math.atan2(flower.upX, -flower.upY)
      const isShut = open < 0.35
      shut.visible = isShut
      opened.view.visible = !isShut
      const tall = Math.max(0.02, high)
      const whole = flower.on ? SCALE * 0.72 : SCALE
      view.scale.set(whole * Math.min(1, 0.3 + tall * 0.7), whole)
      upper.rotation = bend + Math.sin(hit * Math.PI * 1.5) * 0.9
      stem.scale.set(1, tall)
      head.position.set(0, -STALK * tall + 8)
      // The glove nods while it is shut, and looks up when it is open.
      const nod = isShut ? 0.3 : Math.sin(time * 0.06) * 0.06
      head.rotation = bend * 0.7 + nod + mix(waved, wave, alpha)
      const size = isShut ? 1.02 + open * 0.3 : 0.6 + open * 0.6
      const big = size * (1 + 0.14 * eager + 0.85 * hit)
      head.scale.set(big * (isShut ? 1 : 0.5 + open * 0.5), big)
      bells.forEach((one, i) => {
        const side = i === 0 ? -1 : 1
        one.position.set(side * 4, (-38 - i * 19) * tall)
        one.rotation = -side * (0.75 + 0.25 * open) - bend * 1.4
        one.scale.set((0.8 + 0.2 * open) * tall)
      })
      opened.halo.alpha = (0.4 + Math.sin(time * 0.1) * 0.12) * (1 - 0.7 * dusk)
    },
  }
}
type FlowerView = ReturnType<typeof createFlower>

/** The number of the first flower that a light would meet if she threw it now. */
const flowerInWay = (run: Run, { flowers }: FoxgloveKnack): number | null => {
  const { hero, stats, rooms, at } = run
  if (stats.ownAttack !== "foxglove" || flowers.length === 0) return null
  const { grid } = rooms[at]
  const from = heartOf(hero)
  const way = wayOfLight(hero, grid)
  const boxes = flowers.map((flower) => ({ flower, box: boxOfFlower(flower) }))
  const [far, stride, half] = [wayToGo(ownStats(run).reach), 20, 17]
  for (let gone = 0; gone < far; gone += stride) {
    const [x, y] = [from.x + way.x * gone, from.y + way.y * gone]
    if (isStoneAt(grid, x, y)) return null
    const met = boxes.find(
      ({ box: { left, right, top, bottom } }) =>
        x > left - half &&
        x < right + half &&
        y > top - half &&
        y < bottom + half,
    )
    if (met) return met.flower.id
  }
  return null
}

const AIM = ["#fff0c8", PETAL[2]]
const BEADS_APART = 42

/** The way that the fireflies will take, as beads that run along it. */
const drawThread = (
  g: Graphics,
  stops: readonly PointData[],
  flowers: number,
  time: number,
  much: number,
) => {
  g.clear()
  for (let i = 0; i + 1 < stops.length; i += 1) {
    const [from, to] = [stops[i], stops[i + 1]]
    const far = Math.hypot(to.x - from.x, to.y - from.y)
    const turn = { x: (to.x - from.x) / far, y: (to.y - from.y) / far }
    const drift = (time * 0.9) % BEADS_APART
    for (let along = drift; along < far; along += BEADS_APART) {
      // They fade in and out at the flowers.
      const edge = Math.min(1, along / 60, (far - along) / 60)
      const x = from.x + turn.x * along
      const y = from.y + turn.y * along
      // Larger between two flowers, as the fireflies are at their best there.
      const isBetween = i > 0 && i < flowers
      const [a, b] = isBetween ? [15, 7.5] : [10, 4.5]
      g.poly([
        x + turn.x * a,
        y + turn.y * a,
        x - turn.y * b,
        y + turn.x * b,
        x - turn.x * a,
        y - turn.y * a,
        x + turn.y * b,
        y - turn.x * b,
      ])
        .fill({ color: GLOW, alpha: 0.95 * much * edge })
        .stroke({ color: INK, width: 1.5, alpha: 0.6 * much * edge })
    }
  }
}

/** Tendrils that a flower lays around what it holds. They get thin as they tire. */
const drawVines = (g: Graphics, flower: Flower, foe: Foe, time: number) => {
  const left = flower.holdSteps / HOLD_STEPS
  const wide = foe.width / 2 + 6
  const tug = Math.sin(time * 0.9) * (1 + 3 * (1 - left))
  for (const [i, high] of [0.22, 0.6].entries()) {
    const to = i === 0 ? 1 : -1
    // From one side to the other, thick in the middle, with its ends curled up.
    const at = (part: number) => {
      const across = part * 2 - 1
      const sag = 16 * (1 - across * across) - 16 * Math.abs(across) ** 5
      return {
        x: foe.x + tug * to + across * wide * to,
        y: foe.y - foe.height * high + sag - across * 9,
        thick: (3 + 5 * left) * (1 - Math.abs(across) ** 3 * 0.75),
      }
    }
    const parts = Array.from({ length: 13 }, (_, n) => at(n / 12))
    g.poly([
      ...parts.flatMap(({ x, y, thick }) => [x, y - thick]),
      ...parts.toReversed().flatMap(({ x, y, thick }) => [x, y + thick]),
    ])
      .fill(i === 0 ? "#4cc07a" : "#3fae6a")
      .stroke({ color: INK, width: 4, join: "round" })
    for (const part of [0.2, 0.5, 0.8]) {
      const { x, y } = at(part)
      const up = part === 0.5 ? 1 : -1
      g.poly([x - 7, y, x - 2, y + 13 * up, x + 12, y + 17 * up, x + 8, y])
        .fill(part === 0.5 ? "#2c8a5a" : "#5fd08a")
        .stroke({ color: INK, width: 3, join: "round" })
    }
  }
}

/** A ring of petals that closes around the flower she is about to take. */
const drawAim = (g: Graphics, at: PointData, part: number, time: number) => {
  const reach = mix(92, 50, part)
  const count = 8
  for (let i = 0; i < count; i += 1) {
    const way = (i / count) * Math.PI * 2 + time * 0.09
    const [cos, sin] = [Math.cos(way), Math.sin(way)]
    const [near, far, wide] = [reach, reach + 30, 12]
    const middle = (near + far) / 2
    g.poly([
      at.x + cos * near,
      at.y + sin * near,
      at.x + cos * middle - sin * wide,
      at.y + sin * middle + cos * wide,
      at.x + cos * far,
      at.y + sin * far,
      at.x + cos * middle + sin * wide,
      at.y + sin * middle - cos * wide,
    ])
      .fill({ color: AIM[i % AIM.length], alpha: 0.6 + 0.4 * part })
      .stroke({ color: INK, width: 3, alpha: 0.6 + 0.4 * part, join: "round" })
  }
}

/** One for each flower she may have, and the lantern before them. */
const createGauge = () => {
  const lantern = new Graphics()
  const icons = Array.from({ length: MOST_FLOWERS }, (_, i) => {
    const looks = {
      seed: createPart(seedGlass).view,
      shut: createPart(fist).view,
      open: createPart(hand).view,
    }
    const view = new Container({ children: Object.values(looks) })
    view.position.set(-12 + i * 28, 0)
    looks.shut.scale.set(0.56)
    looks.open.scale.set(0.42)
    looks.seed.scale.set(0.38)
    looks.seed.alpha = 0.75
    for (const one of [looks.shut, looks.open]) one.position.set(0, 17)
    return { view, looks }
  })
  return {
    view: new Container({
      children: [lantern, ...icons.map(({ view }) => view)],
    }),
    draw({ flowers, swarm, swarmRest }: FoxgloveKnack) {
      const isHome = !swarm && swarmRest === 0
      lantern
        .clear()
        .roundRect(-47, -16, 18, 30, 6)
        .fill(isHome ? GLOW : "#32405a")
        .stroke({ color: INK, width: 4 })
        .moveTo(-38, -14)
        .lineTo(-38, 12)
        .stroke({ color: INK, width: 2.5 })
        .poly([-48, -16, -28, -16, -33, -23, -43, -23])
        .fill("#ffcf4a")
        .stroke({ color: INK, width: 3 })
      icons.forEach(({ looks }, i) => {
        const flower = flowers[i]
        looks.seed.visible = !flower
        looks.shut.visible = !!flower && !flower.isOpen
        looks.open.visible = !!flower && flower.isOpen
      })
    },
  }
}

const create = (sparks: Sparks): KnackView => {
  const thread = new Graphics()
  const planted = new Container()
  const blooms = createBlooms()
  const behind = new Container({ children: [thread, planted, blooms.view] })
  const flying = new Container()
  const aiming = new Graphics()
  const vines = new Graphics()
  const swarm = createSwarm()
  const lights = createLights()
  const before = new Container({
    children: [vines, aiming, flying, swarm.view, lights.view],
  })
  const gauge = createGauge()
  const flowers = new Map<number, FlowerView>()
  const seeds = new Map<number, Container>()
  let time = 0
  let isStill = false
  let hasFoes = false
  const dusk = createSpring(0, { stiffness: 0.05, damping: 0.6 })
  let wasDusk = 0

  const forget = () => {
    for (const { view } of flowers.values()) view.destroy({ children: true })
    for (const view of seeds.values()) view.destroy({ children: true })
    flowers.clear()
    seeds.clear()
    swarm.clear()
    blooms.clear()
  }

  const nearest = (garden: FoxgloveKnack, { x, y }: PointData) => {
    const [flower] = garden.flowers.toSorted((a, b) => {
      const [p, q] = [mouthOf(a), mouthOf(b)]
      return Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y)
    })
    return flower && flowers.get(flower.id)
  }

  const show = (event: GameEvent, garden: FoxgloveKnack) => {
    if (event.type !== "knack") return
    const petals = (count: number, speed = 8, vy = -2) =>
      sparks.burst(event, {
        count,
        colors: PETAL,
        speed,
        vy,
        size: 24,
        gravity: 0.16,
        life: 40,
      })
    switch (event.what) {
      case "throw":
        sparks.burst(event, { count: 4, colors: POLLEN, speed: 4, size: 13 })
        break
      case "root":
        sparks.burst(event, {
          count: 6,
          colors: ["#3fae6a", "#2c8a5a"],
          speed: 6,
          size: 18,
        })
        break
      // What has fallen comes up again as a flower.
      case "sow":
        blooms.bloom(event, 78, [PETAL[2], PETAL[0], "#fff0c8"])
        petals(7, 6, -5)
        break
      case "cling":
        blooms.bloom(event, 64, [PETAL[2], "#ffe08a", PETAL[0]])
        sparks.burst(event, { count: 9, colors: POLLEN, speed: 7, size: 15 })
        break
      case "chorus":
        nearest(garden, event)?.press()
        blooms.bloom(event, event.force ? 80 : 44, [PETAL[2], "#fff0c8"])
        sparks.glow(event, 100, PETAL[2])
        break
      case "wither":
        petals(9, 5, -1)
        break
      case "open":
        blooms.bloom(event, 52, [PETAL[2], "#fff0c8", PETAL[0]])
        sparks.burst(event, {
          count: 5,
          colors: POLLEN,
          speed: 6,
          size: 13,
          gravity: -0.04,
        })
        break
      case "catch":
      case "snap":
        nearest(garden, event)?.press()
        sparks.ring(event, 54, [PETAL[0], PETAL[2]])
        petals(10)
        break
      case "slap":
        nearest(garden, event)?.slap()
        sparks.crack(event, {
          reach: 130,
          colors: [PETAL[2], "#fff0c8", PETAL[0]],
          count: 9,
          isBehind: true,
        })
        sparks.ring(event, 70, [PETAL[0], "#fff0c8"])
        petals(10, 12, -5)
        break
      case "let go":
        petals(5, 6)
        break
      case "send":
        sparks.glow(event, 130, GLOW)
        sparks.burst(event, {
          count: 7,
          colors: LIGHT,
          speed: 7,
          size: 15,
          gravity: -0.03,
          life: 22,
        })
        break
      case "met":
        blooms.bloom(event, 90, LIGHT)
        sparks.glow(event, 150, GLOW)
        break
      case "home":
        sparks.glow(event, 60, GLOW)
        break
      case "leave":
        petals(8, 7, -4)
        break
      case "swap":
        blooms.bloom(event, 104, [PETAL[0], PETAL[1], PETAL[2]])
        sparks.glow(event, 110, PETAL[0])
        petals(9, 11, -3)
        break
      case "light":
        sparks.glow(event, 80, GLOW)
        sparks.burst(event, { count: 3, colors: LIGHT, speed: 5, size: 13 })
        break
      case "full":
        sparks.ring(event, 70, LIGHT)
        sparks.glow(event, 150, GLOW)
        break
      case "full light":
        blooms.bloom(event, 128, LIGHT)
        sparks.glow(event, 240, GLOW)
        sparks.burst(event, { count: 12, colors: LIGHT, speed: 13, size: 22 })
        break
      case "push":
        sparks.ring(event, 78, LIGHT)
        sparks.burst(event, { count: 6, colors: LIGHT, speed: 8, size: 15 })
        break
      case "split":
      case "grow":
        nearest(garden, event)?.press()
        blooms.bloom(event, event.what === "split" ? 46 : 84, [
          PETAL[2],
          "#fff0c8",
          PETAL[0],
        ])
        break
      case "fade":
        sparks.burst(event, { count: 4, colors: LIGHT, speed: 3, size: 12 })
        break
      case "left":
        petals(5, 6, -3)
        break
      case "blink":
        blooms.bloom(event, 84, [PETAL[0], PETAL[1], PETAL[2]])
        petals(5, 9, -3)
        break
      case "spring":
        nearest(garden, event)?.press()
        petals(12, 9, -6)
        break
    }
  }

  const stepFlowers = (run: Run, garden: FoxgloveKnack) => {
    for (const [id, one] of flowers) {
      if (garden.flowers.some((flower) => flower.id === id)) continue
      one.view.destroy({ children: true })
      flowers.delete(id)
    }
    const inWay = flowerInWay(run, garden)
    for (const flower of garden.flowers) {
      let one = flowers.get(flower.id)
      if (!one) {
        one = createFlower()
        flowers.set(flower.id, one)
        planted.addChild(one.view)
      }
      const { foes } = run.rooms[run.at]
      one.step(
        flower,
        foes.find(({ id }) => id === flower.foe),
        {
          // The one that the next seed takes the place of hangs its head.
          isNext:
            garden.flowers.length === MOST_FLOWERS &&
            flower === garden.flowers[0],
          isInWay: flower.id === inWay,
          carrier: foes.find(({ id }) => id === flower.on?.foe),
          hasBoots: run.finds.has.includes("bouquetBoots"),
        },
      )
      // It bows as she runs by.
      const near = Math.abs(run.hero.x - flower.x) < 40
      if (near && Math.abs(run.hero.y - flower.y) < 60) {
        one.kick(run.hero.vx * 0.004)
      }
    }
  }

  /** Pollen that a seed leaves behind it. */
  const trailSeeds = (garden: FoxgloveKnack) => {
    if (time % 2 === 1) return
    for (const { x, y } of garden.seeds) {
      const look = { colors: [PETAL[2], POLLEN[0]], size: 13, life: 20 }
      sparks.burst({ x, y }, { count: 1, speed: 1, gravity: 0.03, ...look })
    }
  }

  const drawSeeds = (garden: FoxgloveKnack, alpha: number) => {
    for (const [id, view] of seeds) {
      if (garden.seeds.some((one) => one.id === id)) continue
      view.destroy({ children: true })
      seeds.delete(id)
    }
    for (const one of garden.seeds) {
      let view = seeds.get(one.id)
      if (!view) {
        view = createGlowing(seedGlass, PETAL[2], 0.7).view
        view.scale.set(0.62)
        seeds.set(one.id, view)
        flying.addChild(view)
      }
      const { x, y } = placeOf(one, isStill ? 1 : alpha)
      view.position.set(x, y)
      view.rotation = (time + alpha) * 0.42
    }
  }

  return {
    behind,
    before,
    gauge: gauge.view,
    step(run) {
      const garden = gardenOf(run)
      if (!garden) return
      if (run.events.some(({ type }) => type === "room")) forget()
      isStill = run.freeze > 0
      if (!isStill) {
        time += 1
        wasDusk = dusk.now()
        dusk.step(isWon(run.rooms[run.at]) ? 0 : 1)
        stepFlowers(run, garden)
        blooms.step()
        trailSeeds(garden)
      }
      for (const event of run.events) show(event, garden)
      // The last one has fallen, and all of her garden is glad.
      const isNow = !isWon(run.rooms[run.at])
      if (hasFoes && !isNow) for (const one of flowers.values()) one.wave()
      hasFoes = isNow
      swarm.step(garden.swarm, isStill)
    },
    draw(run, alpha) {
      const garden = gardenOf(run)
      if (!garden) return
      const part = isStill ? 1 : alpha
      const { hero } = run
      const { x, y } = placeOf(hero, alpha)
      for (const flower of garden.flowers) {
        const dark = mix(wasDusk, dusk.now(), part)
        flowers.get(flower.id)?.draw(flower, part, dark)
      }
      drawSeeds(garden, alpha)
      swarm.draw(part)
      lights.draw(run, garden.bolts, { x, y }, time + part, part)
      const lantern = { x: x + hero.facing * LANTERN.x, y: y - LANTERN.y }
      const mouths = garden.flowers.map(mouthOf)
      // The way home is another one only if there are two flowers or more.
      const home = mouths.length > 1 ? [lantern] : []
      // With her own staff they stay in, so there is no way to show.
      const isShown = mouths.length > 0 && run.stats.way === "fiddle"
      const stops = isShown ? [lantern, ...mouths, ...home] : []
      drawThread(
        thread,
        stops,
        mouths.length,
        time + part,
        garden.swarm ? 0.4 : 0.8,
      )
      aiming.clear()
      const aimed = garden.flowers.find(({ id }) => id === garden.aim)
      if (aimed) {
        const near = Math.min(1, (garden.aimSteps + part) / SWAP_STEPS)
        drawAim(aiming, mouthOf(aimed), near, time + part)
      }
      blooms.draw(part)
      vines.clear()
      for (const flower of garden.flowers) {
        const { foes } = run.rooms[run.at]
        const foe = foes.find(({ id }) => id === flower.foe)
        if (foe) drawVines(vines, flower, foe, time + part)
      }
      gauge.draw(garden)
    },
  }
}

export const foxglove: KnackLook = {
  pictures: [
    boot,
    leaves,
    stalkGlass,
    bell,
    hand,
    fist,
    seedGlass,
    fly,
    flyWing,
  ],
  create,
}
