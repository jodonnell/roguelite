import { Container } from "pixi.js"
import { boxOf } from "@/src/sim/body"
import {
  type Door,
  MOST_TURNS,
  reachOf,
} from "@/src/sim/heroes/knacks/doorward"
import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import { mix } from "../../between"
import { createHalo } from "../../glass/halo"
import type { Glass } from "../../glass/paintPart"
import { createPart } from "../../glass/part"
import { createRings } from "../../glass/rings"
import { createShards } from "../../glass/shards"
import { door as doorGlass, DOOR_UNDER } from "../doorward"
import { oval } from "../faces"
import type { KnackLook } from "./look"

const COLORS = ["#4fdcb2", "#b8ffe8", "#ffcf4a", "#9a6ad8"]
const DUST = ["#cfd6ff", "#9aa6e0"]

/** A lamp over the door for each turn of the key. */
const lamp: Glass = [
  { points: oval(0, 0, 11), colors: ["#fff2b8"], light: 1.9, outer: 4 },
]
/** Along the arch, from the middle of the door at the height of its spring. */
const LAMPS_AT = { y: -134, across: 54, up: 54 }
const SCALE = 0.7
const POP_STEPS = 8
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
  const view = new Container({ children: [upright, ...lamps] })
  view.visible = false

  return {
    view,
    draw(run: Run, alpha: number) {
      const door = doorOf(run)
      view.visible = door !== null
      if (!door) return
      const { x, y, turns } = door
      const time = run.step + alpha
      const wound = turns / MOST_TURNS
      view.position.set(x, y)
      // Whatever is behind it wants out, more and more.
      view.rotation = Math.sin(time * 0.9) * 0.022 * wound ** 1.5
      const pop = Math.max(0, 1 - (door.age + alpha) / POP_STEPS)
      view.scale.set(SCALE * (1 + pop * 0.22), SCALE * (1 - pop * 0.2))
      view.alpha = mix(view.alpha, isBefore(run, door) ? THIN : 1, 0.25)
      halo.alpha = 0.3 + wound * 0.45 + Math.sin(time * 0.11) * 0.1
      lamps.forEach((one, i) => {
        one.visible = i < turns
      })
    },
  }
}

const GAUGE_APART = 21

/** Five lamps for five turns. They are faint while he has the door himself. */
const createGauge = () => {
  const view = new Container()
  const lamps = Array.from({ length: MOST_TURNS }, (_, i) => {
    const one = view.addChild(createPart(lamp).view)
    one.x = (i - (MOST_TURNS - 1) / 2) * GAUGE_APART
    one.scale.set(0.8)
    return one
  })
  return {
    view,
    draw(door: Door | null) {
      view.alpha = door ? 1 : 0.55
      lamps.forEach((one, i) => {
        one.tint = door && i < door.turns ? 0xffffff : 0x4a4668
      })
    },
  }
}

export const doorward: KnackLook = {
  pictures: [lamp],
  create() {
    const rings = createRings()
    const shards = createShards()
    const door = createDoor()
    const gauge = createGauge()
    let isStill = false

    const show = ({ x, y, what }: GameEvent & { type: "knack" }) => {
      const middle = { x, y: y - 65 }
      if (what === "set down") {
        const dust = { colors: DUST, speed: 6, gravity: -0.03, life: 22 }
        shards.burst({ x, y }, { count: 8, size: 6, ...dust })
        rings.ring(middle, 80, COLORS)
        return
      }
      const turns = Number(what.split(" ")[1])
      const reach = reachOf(turns)
      rings.ring(middle, reach, COLORS)
      rings.glow(middle, reach * 0.8, "#8affdc")
      for (const vx of [-14, 14]) {
        shards.burst(middle, {
          count: 8 + turns * 2,
          colors: COLORS,
          vx,
          vy: -4,
          speed: 9,
          size: 15,
          headStart: 5,
        })
      }
    }

    return {
      behind: new Container({ children: [door.view, rings.view] }),
      before: shards.view,
      gauge: gauge.view,
      step(run) {
        for (const event of run.events) {
          if (event.type === "knack") show(event)
          if (event.type !== "room") continue
          rings.clear()
          shards.clear()
        }
        isStill = run.freeze > 0
        if (isStill) return
        rings.step()
        shards.step(run.rooms[run.at].grid)
      },
      draw(run, alpha) {
        const part = isStill ? 0 : alpha
        door.draw(run, part)
        gauge.draw(doorOf(run))
        rings.draw(part)
        shards.draw(part)
      },
    }
  },
}
