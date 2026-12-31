import { Container, Graphics, type PointData } from "pixi.js"
import {
  type Flower,
  type FoxgloveKnack,
  HOLD_STEPS,
  LANTERN,
  MOST_FLOWERS,
  mouthOf,
  SWAP_STEPS,
} from "@/src/sim/heroes/knacks/foxglove"
import type { GameEvent } from "@/src/sim/events"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { mix, placeOf } from "../../between"
import { createHalo } from "../../glass/halo"
import type { Glass } from "../../glass/paintPart"
import { createPart } from "../../glass/part"
import { createRings } from "../../glass/rings"
import { createShards } from "../../glass/shards"
import { INK } from "../../look"
import { createSpring } from "../../spring"
import {
  bell,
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
import type { KnackLook, KnackView } from "./look"

/** Flowers are painted larger than they are, as heroes are. */
const SCALE = 0.7
const FLIES = 5
/** So many steps lie between a firefly and the next one after it. */
const APART = 1.6
/** How far a firefly gets from the way that all of them go. */
const STRAYS = 15
const LIGHT = [GLOW, "#f4ffd0", "#b4f548"]
const POLLEN = ["#ffe08a", "#fff0c8"]

const gardenOf = ({ hero }: Run): FoxgloveKnack | null =>
  hero.knack?.of === "foxglove" ? hero.knack : null

const withHalo = (glass: Glass, color: string, much = 1) => {
  const halo = createHalo(glass)
  halo.tint = color
  halo.alpha = much
  return {
    view: new Container({ children: [halo, createPart(glass).view] }),
    halo,
  }
}

const createFlower = () => {
  const root = createPart(leaves).view
  const stem = createPart(stalkGlass).view
  const bells = [createPart(bell).view, createPart(bell).view]
  const shut = createPart(fist).view
  const opened = withHalo(hand, "#e9a8ff", 0.7)
  const head = new Container({ children: [shut, opened.view] })
  const upper = new Container({ children: [...bells, stem, head] })
  const view = new Container({ children: [upper, root] })
  /** How far it is out of the ground, and how it bends aside. */
  const grown = createSpring(0, { stiffness: 0.22, damping: 0.74 })
  const bent = createSpring(0, { stiffness: 0.16, damping: 0.86 })
  const spread = createSpring(0, { stiffness: 0.3, damping: 0.68 })
  let was = { grown: 0, bent: 0, spread: 0 }
  let time = Math.random() * 100
  let reach: PointData | null = null

  return {
    view,
    kick: (by: number) => bent.kick(by),
    /** It ducks, and springs up again. */
    press: () => grown.kick(-0.5),
    step(flower: Flower, held: Foe | undefined) {
      time += 1
      was = { grown: grown.now(), bent: bent.now(), spread: spread.now() }
      grown.step(1)
      // It holds on to its foe, which tugs at it.
      reach = held ? { x: held.x, y: held.y - held.height / 2 } : null
      let target = Math.sin(time * 0.045) * 0.05
      if (reach) {
        const across = reach.x - flower.x
        const along = reach.y - flower.y
        const aside = -across * flower.upY + along * flower.upX
        const up = across * flower.upX + along * flower.upY
        const left = flower.holdSteps / HOLD_STEPS
        const tug = Math.sin(time * 0.9) * (0.05 + 0.1 * (1 - left))
        target = Math.atan2(aside, Math.max(30, up)) * 0.8 + tug
      }
      bent.step(target)
      spread.step(flower.isOpen && !reach ? 1 : 0)
    },
    draw(flower: Flower, alpha: number) {
      const high = mix(was.grown, grown.now(), alpha)
      const bend = mix(was.bent, bent.now(), alpha)
      const open = mix(was.spread, spread.now(), alpha)
      view.position.set(flower.x, flower.y)
      view.rotation = Math.atan2(flower.upX, -flower.upY)
      const isShut = open < 0.35
      shut.visible = isShut
      opened.view.visible = !isShut
      const tall = Math.max(0.02, high)
      view.scale.set(SCALE * Math.min(1, 0.3 + tall * 0.7), SCALE)
      upper.rotation = bend
      stem.scale.set(1, tall)
      head.position.set(0, -STALK * tall + 8)
      // The glove nods while it is shut, and looks up when it is open.
      head.rotation = bend * 0.7 + (isShut ? 0.3 : Math.sin(time * 0.06) * 0.06)
      const size = isShut ? 1.02 + open * 0.3 : 0.6 + open * 0.6
      head.scale.set(size * (isShut ? 1 : 0.5 + open * 0.5), size)
      bells.forEach((one, i) => {
        const side = i === 0 ? -1 : 1
        one.position.set(side * 4, (-38 - i * 19) * tall)
        one.rotation = -side * (0.75 + 0.25 * open) - bend * 1.4
        one.scale.set((0.8 + 0.2 * open) * tall)
      })
      opened.halo.alpha = 0.45 + Math.sin(time * 0.1) * 0.15
    },
  }
}
type FlowerView = ReturnType<typeof createFlower>

const createFly = () => {
  const wings = [createPart(flyWing).view, createPart(flyWing).view]
  const body = withHalo(fly, GLOW, 0.9)
  const view = new Container({ children: [wings[0], body.view, wings[1]] })
  return {
    view,
    pose({ x, y }: PointData, turn: number, time: number, size: number) {
      const isBack = Math.cos(turn) < 0
      view.position.set(x, y)
      view.rotation = turn
      view.scale.set(size, isBack ? -size : size)
      wings.forEach((wing, i) => {
        wing.position.set(-1, -6)
        wing.rotation = Math.sin(time * 1.5 + i) * 0.6 - i * 0.4
      })
    },
  }
}

/** The fireflies when they are out: one behind the other, and never quite in line. */
const createSwarm = () => {
  const flies = Array.from({ length: FLIES }, createFly)
  const trail = new Graphics()
  const view = new Container({
    children: [trail, ...flies.map((one) => one.view).reverse()],
  })
  /** Where they were in the last steps, the newest first. */
  let path: PointData[] = []
  let time = 0

  const at = (steps: number): PointData => {
    const i = Math.max(0, Math.min(path.length - 1, steps))
    const [a, b] = [path[Math.floor(i)], path[Math.ceil(i)]]
    return { x: mix(a.x, b.x, i % 1), y: mix(a.y, b.y, i % 1) }
  }

  return {
    view,
    step(swarm: FoxgloveKnack["swarm"], isStill: boolean) {
      if (isStill) return
      time += 1
      if (!swarm) {
        // Those that come last go into the lantern a little later.
        path = path.length > 1 ? path.slice(0, -2) : []
        return
      }
      if (path.length === 0) path.push({ x: swarm.wasX, y: swarm.wasY })
      path = [{ x: swarm.x, y: swarm.y }, ...path].slice(0, 14)
    },
    draw(alpha: number) {
      view.visible = path.length > 1
      trail.clear()
      if (!view.visible) return
      const now = time + alpha
      for (let i = path.length - 2; i >= 0; i -= 1) {
        const [a, b] = [at(i + 1 - alpha), at(i + 2 - alpha)]
        const left = 1 - i / 13
        trail
          .moveTo(a.x, a.y)
          .lineTo(b.x, b.y)
          .stroke({
            color: GLOW,
            width: 26 * left,
            alpha: 0.13 * left,
            cap: "round",
          })
          .moveTo(a.x, a.y)
          .lineTo(b.x, b.y)
          .stroke({
            color: LIGHT[1],
            width: 7 * left,
            alpha: 0.4 * left,
            cap: "round",
          })
      }
      flies.forEach((one, i) => {
        const behind = i * APART + 1 - alpha
        const here = at(behind)
        const before = at(behind + 1)
        const turn = Math.atan2(here.y - before.y, here.x - before.x)
        const aside = i === 0 ? 4 : STRAYS
        const place = {
          x: here.x + Math.cos(now * 0.31 + i * 2.4) * aside,
          y: here.y + Math.sin(now * 0.43 + i * 1.9) * aside,
        }
        one.pose(place, turn, now + i * 3, 0.95 - i * 0.07)
      })
    },
    clear() {
      path = []
    },
  }
}

const BEADS_APART = 42

/** The way that the fireflies will take, as beads that run along it. */
const drawThread = (
  g: Graphics,
  stops: readonly PointData[],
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
      const [a, b] = [8, 3.4]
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
        .fill({ color: GLOW, alpha: 0.75 * much * edge })
        .stroke({ color: INK, width: 1.5, alpha: 0.6 * much * edge })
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
    const [near, far, wide] = [reach, reach + 22, 9]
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
      .fill({ color: PETAL[i % PETAL.length], alpha: 0.4 + 0.6 * part })
      .stroke({ color: INK, width: 3, alpha: 0.4 + 0.6 * part, join: "round" })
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
    view.position.set(-8 + i * 26, 0)
    looks.shut.scale.set(0.5)
    looks.open.scale.set(0.46)
    looks.seed.scale.set(0.42)
    for (const one of [looks.shut, looks.open]) one.position.set(0, 14)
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
        .roundRect(-44, -16, 20, 30, 6)
        .fill(isHome ? GLOW : "#32405a")
        .stroke({ color: INK, width: 4 })
        .moveTo(-34, -14)
        .lineTo(-34, 12)
        .stroke({ color: INK, width: 2.5 })
        .poly([-46, -16, -22, -16, -28, -23, -40, -23])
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

const create = (): KnackView => {
  const thread = new Graphics()
  const planted = new Container()
  const rings = createRings()
  const behind = new Container({ children: [thread, planted] })
  const flying = new Container()
  const aiming = new Graphics()
  const swarm = createSwarm()
  const shards = createShards()
  const before = new Container({
    children: [aiming, flying, rings.view, swarm.view, shards.view],
  })
  const gauge = createGauge()
  const flowers = new Map<number, FlowerView>()
  const seeds = new Map<number, Container>()
  let time = 0
  let isStill = false

  const forget = () => {
    for (const { view } of flowers.values()) view.destroy({ children: true })
    for (const view of seeds.values()) view.destroy({ children: true })
    flowers.clear()
    seeds.clear()
    swarm.clear()
    shards.clear()
    rings.clear()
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
      shards.burst(event, {
        count,
        colors: PETAL,
        speed,
        vy,
        size: 11,
        gravity: 0.16,
        life: 40,
      })
    switch (event.what) {
      case "throw":
        shards.burst(event, { count: 4, colors: POLLEN, speed: 4, size: 6 })
        break
      case "root":
        shards.burst(event, {
          count: 6,
          colors: ["#3fae6a", "#2c8a5a"],
          speed: 6,
          size: 8,
        })
        break
      case "wither":
        petals(9, 5, -1)
        break
      case "open":
        rings.ring(event, 62, [PETAL[2], "#fff0c8"])
        rings.glow(event, 110, PETAL[2])
        shards.burst(event, {
          count: 8,
          colors: POLLEN,
          speed: 6,
          size: 6,
          gravity: -0.04,
        })
        break
      case "catch":
      case "snap":
        nearest(garden, event)?.press()
        rings.ring(event, 70, [PETAL[0], PETAL[2]])
        petals(10)
        break
      case "let go":
        petals(5, 6)
        break
      case "send":
        rings.glow(event, 130, GLOW)
        shards.burst(event, {
          count: 7,
          colors: LIGHT,
          speed: 7,
          size: 7,
          gravity: -0.03,
          life: 22,
        })
        break
      case "met":
        rings.ring(event, 70, LIGHT)
        rings.glow(event, 150, GLOW)
        break
      case "home":
        rings.glow(event, 80, GLOW)
        break
      case "leave":
        rings.glow(event, 150, PETAL[2])
        petals(14, 9, -4)
        break
      case "swap":
        rings.ring(event, 118, [PETAL[0], PETAL[2], "#fff0c8"])
        rings.glow(event, 190, PETAL[2])
        petals(18, 13, -3)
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
      )
      // It bows as she runs by.
      const near = Math.abs(run.hero.x - flower.x) < 40
      if (near && Math.abs(run.hero.y - flower.y) < 60) {
        one.kick(run.hero.vx * 0.004)
      }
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
        view = withHalo(seedGlass, PETAL[2], 0.7).view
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
        stepFlowers(run, garden)
        rings.step()
        shards.step(run.rooms[run.at].grid)
      }
      for (const event of run.events) show(event, garden)
      swarm.step(garden.swarm, isStill)
    },
    draw(run, alpha) {
      const garden = gardenOf(run)
      if (!garden) return
      const part = isStill ? 1 : alpha
      const { hero } = run
      const { x, y } = placeOf(hero, alpha)
      for (const flower of garden.flowers) {
        flowers.get(flower.id)?.draw(flower, part)
      }
      drawSeeds(garden, alpha)
      swarm.draw(part)
      const lantern = { x: x + hero.facing * LANTERN.x, y: y - LANTERN.y }
      const mouths = garden.flowers.map(mouthOf)
      const stops = mouths.length > 0 ? [lantern, ...mouths, lantern] : []
      drawThread(thread, stops, time + part, garden.swarm ? 0.35 : 0.6)
      aiming.clear()
      const aimed = garden.flowers.find(({ id }) => id === garden.aim)
      if (aimed) {
        const near = Math.min(1, (garden.aimSteps + part) / SWAP_STEPS)
        drawAim(aiming, mouthOf(aimed), near, time + part)
      }
      rings.draw(part)
      shards.draw(isStill ? 0 : alpha)
      gauge.draw(garden)
    },
  }
}

export const foxglove: KnackLook = {
  pictures: [leaves, stalkGlass, bell, hand, fist, seedGlass, fly, flyWing],
  create,
}
