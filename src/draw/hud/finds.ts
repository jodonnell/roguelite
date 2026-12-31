import { Container, Graphics } from "pixi.js"
import { mix } from "@/src/draw/between"
import { findLooks } from "@/src/draw/finds/index"
import { createPart } from "@/src/draw/glass/part"
import { say } from "@/src/draw/pages/text"
import { createSpring } from "@/src/draw/spring"
import { createRays } from "@/src/draw/moments/rays"
import { STAGE_HEIGHT } from "@/src/draw/stage"
import { type FindName, findOf } from "@/src/sim/finds"
import type { Run } from "@/src/sim/state"
import { type Corner, createClearing } from "./clear"

type FindsRow = Readonly<{
  /** Those that it has had for a while. */
  view: Container
  /** Those that are held up. */
  flying: Container
  /** `seen` is the corner of the part of the room that is seen. */
  step: (run: Run, seen: Corner) => void
  draw: (run: Run, seconds: number, seen: Corner) => void
}>

const LEFT = 60
const Y = STAGE_HEIGHT - 37
/** How far apart they are. If there are many, they move together. */
const APART = 60
const WIDEST = 430
const RADIUS = 25
const SIZE = 0.225
/** A new one is held up over the hero, and then flies to its place. */
const HELD = { over: 212, size: 0.72, steps: 50, flies: 26, reach: 200 }
/** Until then the page with the cards is still in front of it. */
const HIDDEN_STEPS = 15

type Item = {
  name: FindName
  view: Container
  picture: Container
  count: ReturnType<typeof say>
  /** Its light, for as long as it is held up. */
  rays: ReturnType<typeof createRays> | null
  hop: ReturnType<typeof createSpring>
  /** Where it was held up, and for how many steps it has been here. */
  from: Readonly<{ x: number; y: number }> | null
  age: number
  x: number
}

const smooth = (part: number) => part * part * (3 - 2 * part)

/** The finds that a hero has, small and quiet at the bottom of the picture. */
export const createFindsRow = (): FindsRow => {
  const row = new Container()
  /** Those that are on their way hide behind nothing. */
  const flying = new Container()
  const clear = createClearing(row, 0.25)
  let items: Item[] = []
  let shownFor: Run | null = null

  const add = (name: FindName, { hero }: Run, seen: Corner, isNew: boolean) => {
    const back = new Graphics().circle(0, 0, RADIUS + 3).fill("#120e24")
    back.circle(0, 0, RADIUS).fill({ color: "#2a2c70", alpha: 0.9 })
    const picture = createPart(findLooks[name].emblem).view
    const count = say("", 19, 15, { size: 23, color: "#fff4d6" })
    const view = new Container({ children: [back, picture, count] })
    const rays = isNew ? createRays(findLooks[name].colors[0]) : null
    if (rays) view.addChildAt(rays.view, 1)
    const from = isNew
      ? {
          x: (hero.x - seen.x) * seen.scale,
          y: Math.max(120, (hero.y - seen.y) * seen.scale - HELD.over),
        }
      : null
    const hop = createSpring(0, { stiffness: 0.2, damping: 0.72 })
    const x = LEFT + items.length * APART
    const age = isNew ? -HIDDEN_STEPS : 0
    items.push({ name, view, picture, count, rays, hop, from, age, x })
    ;(isNew ? flying : row).addChild(view)
  }

  return {
    view: new Container({ children: [row] }),
    flying,
    step(run, seen) {
      if (shownFor !== run) {
        for (const { view } of items) view.destroy({ children: true })
        items = []
        shownFor = run
      }
      const gained = run.events.flatMap((event) =>
        event.type === "gained" ? [event.find] : [],
      )
      // One that was eaten is gone, and the others move together.
      items = items.filter((item) => {
        if (run.finds.has.includes(item.name)) return true
        item.view.destroy({ children: true })
        return false
      })
      for (const name of run.finds.has.slice(items.length)) {
        add(name, run, seen, gained.includes(name))
      }
      for (const event of run.events) {
        if (event.type !== "find") continue
        items.find(({ name }) => name === event.find)?.hop.kick(6)
      }
      // They are held up only once the cards are gone.
      for (const item of items) {
        item.hop.step(0)
        if (!run.finds.offer) item.age += 1
        if (!item.from || item.age < HELD.steps + HELD.flies) continue
        item.from = null
        item.rays?.view.destroy({ children: true })
        item.rays = null
        item.hop.kick(8)
        row.addChild(item.view)
      }
    },
    draw(run, seconds, seen) {
      const apart = Math.min(APART, WIDEST / Math.max(1, items.length - 1))
      items.forEach((item, i) => {
        const { name, view, picture, count, rays, hop, from, age } = item
        const { count: countOf, isOut } = findOf(name)
        item.x += (LEFT + i * apart - item.x) * (1 - Math.exp(-seconds * 10))
        const up = Math.max(0, hop.now())
        const left = countOf?.(run) ?? 0
        count.text = left > 0 ? String(left) : ""
        const isOver = isOut?.(run) ?? false
        picture.tint = isOver ? "#4a4870" : "#ffffff"
        view.alpha = isOver ? 0.6 : 1
        if (!from) {
          view.position.set(item.x, Y - up)
          view.scale.set(1)
          picture.scale.set(SIZE * (1 + up * 0.012))
          return
        }
        view.visible = !run.finds.offer && age > 0
        // The second of two waits beside the first.
        const beside = items.slice(0, i).filter((other) => other.from).length
        const part = smooth(
          Math.max(0, Math.min(1, (age - HELD.steps) / HELD.flies)),
        )
        const grown = Math.min(1, age / 9)
        const pop = grown * (1 + 0.35 * Math.sin(grown * Math.PI))
        const size = mix(HELD.size * pop, SIZE, part)
        view.position.set(
          mix(from.x + beside * 130, item.x, part),
          mix(from.y - 5 * Math.sin(age * 0.12), Y, part) -
            90 * Math.sin(part * Math.PI),
        )
        picture.scale.set(size)
        rays?.draw(age, HELD.reach * pop, grown * (1 - part))
        count.visible = part === 1
        view.children[0].scale.set(size / SIZE)
        view.children[0].alpha = part
      })
      for (const { count, from } of items) if (!from) count.visible = true
      const box = {
        left: 0,
        right: LEFT + apart * items.length,
        top: Y - 34,
        bottom: STAGE_HEIGHT,
      }
      if (items.length > 0) clear(run, box, seconds, seen)
    },
  }
}
