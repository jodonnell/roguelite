import { Container } from "pixi.js"
import type { Bee } from "@/src/sim/bees"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { createShards } from "./glass/shards"
import { oval } from "./heroes/faces"
import type { HeroFigure } from "./look"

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

const createBeeView = () => {
  const wings = [createPart(wing).view, createPart(wing).view]
  const view = new Container({
    children: [wings[0], createPart(body).view, wings[1]],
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
      const long = task === "called" ? 1.3 : 1
      view.scale.set(ahead * SCALE * long, SCALE / long)
      view.rotation = ahead * turn
      wings.forEach((one, i) => {
        one.position.set(-2 + i * 5, -10)
        one.rotation = Math.sin(time * 1.9 + i * 0.8) * 0.55 - 0.1
      })
    },
  }
}

/** The bees that fly with their keeper. They come and go with the run. */
export const createBeesView = (): HeroFigure => {
  preloadGlass([body, wing])
  const shards = createShards()
  const flying = new Container()
  const view = new Container({ children: [shards.view, flying] })
  let bees: ReturnType<typeof createBeeView>[] = []
  let shown: Run | null = null

  return {
    view,
    step(run) {
      if (shown !== run) {
        shown = run
        shards.clear()
        for (const { view: old } of bees) old.destroy({ children: true })
        bees = run.bees.map(createBeeView)
        for (const { view: bee } of bees) flying.addChild(bee)
      }
      if (run.freeze > 0) return
      if (run.events.some(({ type }) => type === "room")) shards.clear()
      shards.step(run.rooms[run.at].grid)
      for (const bee of run.bees) {
        if (bee.task !== "called") continue
        shards.burst(
          { x: bee.x, y: bee.y - bee.height / 2 },
          {
            count: 1,
            colors: HONEY,
            speed: 2,
            size: 9,
            gravity: 0.1,
            life: 16,
          },
        )
      }
    },
    draw(run, alpha) {
      const time = run.step + (run.freeze > 0 ? 0 : alpha)
      run.bees.forEach((bee, i) => bees[i]?.draw(bee, time + i * 7, alpha))
      shards.draw(run.freeze > 0 ? 0 : alpha)
    },
  }
}
