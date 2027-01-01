import { Container, Graphics, type PointData } from "pixi.js"
import type { Run } from "@/src/sim/state"
import type { Sworn } from "@/src/sim/promises/vow"
import { clamp01, mix, placeOf, smooth } from "../between"
import type { Corner } from "../hud/clear"
import { createHats, placeHat, SMALLER, STACK } from "../lucky/hats"
import { headOf } from "../lucky/pose"
import { createRays } from "../moments/rays"
import { drawCoin } from "../pages/text"
import { STAGE_WIDTH } from "../size"
import { turns } from "../turns"
import { words } from "../words"
import { howOf, keptOf } from "./words"

/*
 * What was promised, in the castle: the hat where it lies, or on who has it on, and then
 * on the head of who has fetched it, over its own. To keep one is a moment of its own.
 */

/** It lies on the floor, a little askew, and a light is on it. */
const LIES = { size: 1, up: 7, turn: -0.1 }
/** On the head of the hero. More than so many would hide the room. */
const WORN = { size: 0.64, most: 3, over: 6 }
/** It flies up to there, and stays on top of everything for so long. */
const RISES = 34
const HOLDS = 64
const FALLS = 20
const HIGH = 210
const BIG = 1.35
/** The words are read for so long. */
const READ = 190
const FADES = 16
const OVER_HERO = 415
const CLEAR = { top: 190, side: 330 }

const createShine = () => {
  const shine = new Graphics()
  for (let r = 20; r <= 190; r += 10)
    shine.circle(0, 0, r).fill({ color: "#ffd98a", alpha: 0.014 })
  shine.blendMode = "add"
  return shine
}

/** Who it was for, and what is at home now, under each other. */
const createSays = (title: string, gold: number | null, more: string) => {
  const name = words(title, 0, 0, { size: 62, color: "#ffe9a8", hasEdge: true })
  const view = new Container<Container>({ children: [name] })
  const line = words(gold === null ? more : `+${gold}, safe at home`, 0, 60, {
    size: 38,
    color: "#fff4d6",
    hasEdge: true,
  })
  view.addChild(line)
  if (gold !== null) {
    const coin = new Graphics({ x: -line.width / 2 - 6, y: 60 })
    drawCoin(coin, 0, 0, 17)
    line.x = 18
    view.addChild(coin)
  }
  return { view, text: `${title} ${line.text}` }
}

export const createVowView = () => {
  const lying = createHats()
  const shine = createShine()
  const sparks = new Graphics()
  const back = new Container({ children: [shine, lying.view, sparks] })
  const over = createHats()
  const worn = createHats()
  const rays = createRays("#ffe08a")
  const said = new Container()
  const onHero = new Container({ children: [rays.view, worn.view] })
  let says: ReturnType<typeof createSays> | null = null
  let age = Infinity
  /** Where the hat was as it was fetched. */
  let from: PointData = { x: 0, y: 0 }

  const say = (next: ReturnType<typeof createSays>) => {
    says?.view.destroy({ children: true })
    says = next
    said.addChild(next.view)
    age = 0
  }

  /** Nobody hears what was said to another one. */
  let heir: Run["heir"] | null = null
  const begin = (run: Run) => {
    heir = run.heir
    says?.view.destroy({ children: true })
    says = null
    age = Infinity
  }

  const drawLying = (run: Run, { place, vow }: Sworn, alpha: number) => {
    back.visible = place?.room === run.at
    if (!place || !back.visible || !("of" in vow)) return
    lying.wear([vow.of])
    const time = run.step + alpha
    back.position.set(place.x, place.y)
    const [hat] = lying.view.children
    const nod = Math.max(0, Math.sin(time * 0.045)) ** 6
    hat.scale.set(LIES.size)
    hat.position.set(0, -LIES.up - nod * 9)
    hat.rotation = LIES.turn - nod * 0.1
    shine.y = -36
    shine.alpha = 0.8 + 0.2 * Math.sin(time * 0.05)
    sparks.clear()
    for (let i = 0; i < 4; i += 1) {
      const part = (time / 90 + i / 4) % 1
      const size = 7 * Math.sin(part * Math.PI)
      const x = Math.sin(i * 2.4 + 0.6) * 62
      const y = -24 - part * 92
      sparks
        .poly([x, y - size, x + size * 0.6, y, x, y + size, x - size * 0.6, y])
        .fill({ color: "#fff3b0", alpha: 0.9 })
    }
  }

  const drawOver = (run: Run, alpha: number) => {
    const foe = run.rooms[run.at].foes.find(({ hat }) => hat)
    over.view.visible = !!foe?.hat
    if (!foe?.hat) return
    over.wear(foe.hat === shownHat ? shownHats : hatsOf(foe.hat))
    const { x: aside, up, size } = headOf(foe.kind)
    const { x, y } = placeOf(foe, alpha)
    over.view.position.set(x + aside * foe.facing, y - up)
    const [hat] = over.view.children
    hat.scale.set(size * foe.facing, size)
    hat.rotation = Math.sin((run.step + alpha) * 0.07) * 0.05
  }
  let shownHat: object | null = null
  let shownHats: Parameters<typeof over.wear>[0] = []
  const hatsOf = (hat: Parameters<typeof over.wear>[0][number]) => {
    shownHat = hat
    shownHats = [hat]
    return shownHats
  }

  let wornOf: Sworn | null = null
  const drawWorn = (run: Run, vow: Sworn, alpha: number, crown: PointData) => {
    worn.view.visible = vow.isKept && vow.hats.length > 0
    if (!worn.view.visible) return
    if (wornOf?.vow !== vow.vow) worn.wear(vow.hats.slice(-WORN.most))
    wornOf = vow
    const { facing } = run.hero
    const time = run.step + alpha
    const since = age === Infinity ? Infinity : age + (run.freeze ? 0 : alpha)
    const up = smooth(since / RISES)
    const down = smooth((since - RISES - HOLDS) / FALLS)
    const hero = placeOf(run.hero, alpha)
    const high = { x: hero.x, y: hero.y - HIGH }
    worn.view.position.set(
      mix(mix(from.x, high.x, up), crown.x, down),
      mix(mix(from.y, high.y, up), crown.y + WORN.over, down),
    )
    const size = mix(mix(LIES.size, BIG, up), WORN.size, down)
    worn.view.children.forEach((hat, i) => {
      placeHat(hat, i, size)
      hat.scale.set(size * SMALLER ** i * facing, size * SMALLER ** i)
      const sway = Math.sin(time * 0.12 - i) * 0.05 * (i + 1)
      hat.rotation = sway + (up < 1 ? (1 - up) * -0.6 : 0)
    })
    const isHigh = since < RISES + HOLDS + FALLS
    rays.view.visible = isHigh
    if (!isHigh) return
    const bright = Math.min(up, 1 - down)
    const top = worn.view.y - (STACK * (worn.view.children.length - 1)) / 2
    rays.view.position.set(worn.view.x, top - 40 * size)
    rays.draw(time / 60, 190, bright)
  }

  return {
    /** Before the foes, over them, before the hero, and before all. */
    back,
    over: over.view,
    worn: onHero,
    front: said,
    step(run: Run) {
      if (run.heir !== heir) begin(run)
      if (run.freeze === 0) age += 1
      const { vow } = run
      if (!vow) return
      if (vow.place) from = { x: vow.place.x, y: vow.place.y - LIES.up }
      const marked = run.rooms[run.at].foes.find(({ hat }) => hat)
      if (marked) from = { x: marked.x, y: marked.y - headOf(marked.kind).up }
      for (const event of run.events) {
        if (event.type !== "vow") continue
        const isKept = event.what === "kept"
        const title = isKept ? keptOf(vow.vow) : "That's enough gold!"
        say(createSays(title, isKept ? event.gold : null, howOf(vow.vow)))
      }
      if (!says) return
      said.visible = turns.ask("vow", "danger", says.text)
      if (age < READ && !run.ending) return
      says.view.destroy({ children: true })
      says = null
    },
    draw(run: Run, alpha: number, crown: PointData, seen: Corner) {
      const { vow } = run
      back.visible = worn.view.visible = rays.view.visible = false
      if (!vow) return
      drawLying(run, vow, alpha)
      drawOver(run, alpha)
      drawWorn(run, vow, alpha, crown)
      if (!says) return
      const { x, y } = placeOf(run.hero, alpha)
      const wide = STAGE_WIDTH / seen.scale
      said.position.set(
        Math.max(seen.x + CLEAR.side, Math.min(seen.x + wide - CLEAR.side, x)),
        Math.max(seen.y + CLEAR.top, y - OVER_HERO),
      )
      const come = clamp01((age + alpha) / 10)
      said.scale.set(mix(0.5, 1, 1 - (1 - come) ** 3))
      said.alpha = clamp01((READ - age) / FADES)
    },
  }
}
