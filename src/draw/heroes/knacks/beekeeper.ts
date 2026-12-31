import { Container } from "pixi.js"
import type { Bee } from "@/src/sim/heroes/knacks/beekeeper"
import type { Run } from "@/src/sim/state"
import { mix, placeOf } from "../../between"
import type { Glass } from "../../glass/paintPart"
import { createHalo } from "../../glass/halo"
import { createPart } from "../../glass/part"
import { createRings } from "../../glass/rings"
import { createShards } from "../../glass/shards"
import { oval } from "../faces"
import type { KnackLook } from "./look"

const NIGHT = "#2a1a30"
const HONEY = ["#ffd45a", "#fff2b8", "#ffb52a"]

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
    colors: ["#ffc42e", NIGHT],
    light: 1.5,
    outer: 4.5,
    inner: 2,
    cut: (x) => Math.floor((x + 26) / 10),
  },
  { points: oval(16, -2, 11, 11), colors: ["#ffd45a"], light: 1.4, outer: 4 },
  { points: oval(20, -4, 3.6, 4.4), colors: [NIGHT], light: 0.3, outer: 0 },
]
const wing: Glass = [
  {
    points: [0, 0, -14, -12, -20, -32, -4, -36, 8, -16],
    colors: ["#eafcff"],
    light: 1.4,
    outer: 3,
  },
]

const SCALE = 0.52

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
  return {
    view,
    draw(bee: Bee, time: number, alpha: number) {
      const { x, y } = placeOf(bee, alpha)
      const { vx, vy, task } = bee
      const isFast = Math.hypot(vx, vy) > 6
      if (Math.abs(vx) > 1) ahead = vx < 0 ? -1 : 1
      const to = isFast ? Math.atan2(vy, Math.abs(vx)) : 0.12
      turn += (to - turn) * 0.4
      view.position.set(x, y - bee.height / 2 + Math.sin(time * 0.5) * 2)
      // Drawn out long as it darts.
      const long = task === "called" ? 1.45 : 1
      halo.alpha = task === "called" ? 0.95 : 0
      view.scale.set(ahead * SCALE * long, SCALE / long)
      view.rotation = ahead * turn
      wings.forEach((one, i) => {
        one.position.set(-2 + i * 5, -10)
        one.rotation = Math.sin(time * 1.9 + i * 0.8) * 0.55 - 0.1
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
        // Three over two, as in a comb.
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

/** When the run is over they come and circle over their keeper. */
const LAST_CIRCLE = { x: 64, y: 16, above: 128, steps: 24 }

export const beekeeper: KnackLook = {
  deed: "Call the bees home",
  pictures: [body, wing],
  create() {
    const shards = createShards()
    const rings = createRings()
    const flying = new Container()
    const gauge = createGauge()
    const views: ReturnType<typeof createBeeView>[] = []
    /** Where they are once the rules have nothing more to say of them. */
    let after: Bee[] | null = null
    let isStill = false

    return {
      behind: rings.view,
      before: new Container({ children: [shards.view, flying] }),
      gauge: gauge.view,
      step(run) {
        const bees = beesOf(run)
        while (views.length < bees.length) {
          const one = createBeeView()
          views.push(one)
          flying.addChild(one.view)
        }
        for (const event of run.events) {
          if (event.type === "room") {
            shards.clear()
            rings.clear()
          }
          if (event.type !== "knack") continue
          if (event.what === "sting") {
            shards.burst(event, {
              count: 4,
              colors: HONEY,
              speed: 6,
              size: 8,
              life: 18,
            })
          }
          if (event.what === "whistle") {
            rings.ring(event, 70, HONEY)
            rings.ring(event, 120, HONEY)
          }
        }
        isStill = run.freeze > 0
        if (isStill) return
        rings.step()
        shards.step(run.rooms[run.at].grid)
        for (const bee of bees) {
          if (bee.task !== "called") continue
          shards.burst(
            { x: bee.x, y: bee.y - bee.height / 2 },
            {
              count: 2,
              colors: HONEY,
              speed: 1.5,
              size: 13,
              gravity: 0.08,
              life: 18,
            },
          )
        }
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
        bees.forEach((bee, i) => views[i]?.draw(bee, time + i * 7, part))
        gauge.draw(bees)
        rings.draw(isStill ? 0 : alpha)
        shards.draw(isStill ? 0 : alpha)
      },
    }
  },
}
