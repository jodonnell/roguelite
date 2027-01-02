import { Container } from "pixi.js"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { createPart, type Part, preloadGlass } from "./glass/part"
import type { Glass } from "./glass/paintPart"
import type { Chain, Lamp } from "./glass/room"

/*
 * The chains that platforms hang on, and the lamps. They swing when something
 * goes by, and then come to rest.
 */

const linkGlass: Glass = [
  {
    points: [0, -14, 5, -8, 5, 8, 0, 14, -5, 8, -5, -8],
    colors: ["#8a7458", "#7c684e"],
    light: 0.62,
    outer: 2.6,
  },
]
const LINK = 30

/** It hangs from 0, 0, which is where the light of the lamp is, too. */
const lampGlass: Glass = [
  {
    points: [-15, -42, 15, -42, 29, -8, 14, 30, -14, 30, -29, -8],
    colors: ["#ff8420", "#ffa038", "#ff7618"],
    light: 1.1,
    outer: 4.5,
    inner: 2.6,
    isSharp: true,
    cut: (x) => Math.floor(x / 15 + 0.5),
  },
  {
    points: [-18, -53, 18, -53, 18, -41, -18, -41],
    colors: ["#ffc23e"],
    light: 0.8,
    outer: 3.6,
    isSharp: true,
  },
  {
    points: [-13, 29, 13, 29, 5, 41, -5, 41],
    colors: ["#e0a030"],
    light: 0.75,
    outer: 3.4,
    isSharp: true,
  },
]
/** As wide as a desk, for whoever reads under it. */
const greenGlass: Glass = [
  {
    points: [-17, 4, 17, 4, 11, 15, -11, 15],
    colors: ["#fff2c4"],
    light: 1.1,
    outer: 3.4,
  },
  {
    points: [-46, 6, -42, -10, -22, -40, 22, -40, 42, -10, 46, 6],
    colors: ["#2fbf78", "#42cf8a", "#28ae6c"],
    light: 1,
    outer: 4.5,
    inner: 2.6,
    isSharp: true,
    cut: (x) => Math.floor(x / 18 + 0.5),
  },
  {
    points: [-10, -53, 10, -53, 10, -39, -10, -39],
    colors: ["#e0b04a"],
    light: 0.75,
    outer: 3.4,
    isSharp: true,
  },
]
const LAMP_TOP = 56
const LAMP_IN_FIGHT = 0.5
const LAMP_TURNS_UP = 0.05

/** Something that swings back to its middle, slower and slower. */
const createSwing = (stiffness: number, damping: number) => {
  let off = 0
  let speed = 0
  return {
    push(by: number) {
      speed += by
    },
    step() {
      speed = (speed - off * stiffness) * damping
      off += speed
    },
    off: () => off,
    isStill: () => Math.abs(off) < 0.0005 && Math.abs(speed) < 0.0005,
  }
}
type Swing = ReturnType<typeof createSwing>

/** A lamp turns by this at most, in half circles. */
const MOST_TURN = 0.7
/** How far from it a body still takes it along. */
const LAMP_REACH = 74
const CHAIN_REACH = 46

type HangingLamp = Lamp & { swing: Swing; view: Container }
type HangingChain = Chain & { swing: Swing; links: Container[] }

type Mover = Readonly<{
  x: number
  y: number
  height: number
  vx: number
}>

export const createHangings = () => {
  preloadGlass([linkGlass, lampGlass, greenGlass])
  const chainsView = new Container()
  const lampsView = new Container()
  const view = new Container({ children: [chainsView, lampsView] })
  let lamps: HangingLamp[] = []
  let chains: HangingChain[] = []
  /** Those that no room uses now are kept for the next. */
  const links: Part[] = []
  let used = 0
  let lampBurns = 1

  const takeLink = () => {
    const link = links[used] ?? createPart(linkGlass)
    if (used === links.length) links.push(link)
    used += 1
    link.view.visible = true
    return link.view
  }

  const place = (chain: HangingChain) => {
    const long = chain.bottom - chain.top
    chain.links.forEach((link, i) => {
      const y = LINK / 2 + i * LINK
      // It is held at both ends, so its middle goes farthest.
      const bend = Math.sin((Math.PI * y) / long) * chain.swing.off()
      link.position.set(chain.x + bend, chain.top + y)
    })
  }

  /** What `body` does to all that it touches. */
  const brush = ({ x, y, height, vx }: Mover) => {
    for (const { swing, ...lamp } of lamps) {
      const isAt = y > lamp.y - 60 && y - height < lamp.y + 50
      if (!isAt || Math.abs(x - lamp.x) > LAMP_REACH) continue
      swing.push(-vx * 0.0004)
    }
    for (const { swing, ...chain } of chains) {
      const isAt = y > chain.top && y - height < chain.bottom
      if (!isAt || Math.abs(x - chain.x) > CHAIN_REACH) continue
      swing.push(vx * 0.06)
    }
  }
  const shakeAll = (by: number) => {
    lamps.forEach(({ swing }, i) => swing.push((i % 2 ? -by : by) * 0.004))
    chains.forEach(({ swing }, i) => swing.push(i % 2 ? -by : by))
  }

  return {
    view,
    /** All of them swing the same way, as a blow goes through the room. */
    sway(by: number) {
      for (const { swing } of lamps) swing.push(-by * 0.02)
      for (const { swing } of chains) swing.push(by * 4)
    },
    show(room: Readonly<{ lamps: readonly Lamp[]; chains: readonly Chain[] }>) {
      for (const { view: old } of lamps) old.destroy({ children: true })
      lamps = room.lamps.map((lamp) => {
        const { top, y } = lamp
        const hanging = new Container({ x: lamp.x, y: top })
        const count = Math.floor((y - LAMP_TOP - top) / LINK) + 1
        for (let i = 0; i < count; i += 1) {
          const link = createPart(linkGlass).view
          link.position.set(0, y - top - LAMP_TOP - (i + 0.4) * LINK)
          hanging.addChild(link)
        }
        const body = createPart(lamp.isGreen ? greenGlass : lampGlass).view
        body.position.set(0, y - top)
        hanging.addChild(body)
        lampsView.addChild(hanging)
        return { ...lamp, view: hanging, swing: createSwing(0.006, 0.985) }
      })
      used = 0
      chains = room.chains.map((chain) => {
        const count = Math.floor((chain.bottom - chain.top) / LINK)
        const own = Array.from({ length: count }, takeLink)
        for (const link of own) chainsView.addChild(link)
        return { ...chain, links: own, swing: createSwing(0.16, 0.93) }
      })
      for (const { view: spare } of links.slice(used)) spare.visible = false
      for (const chain of chains) place(chain)
    },
    /** `light` is how much of its light is left to the room, from 0 to 1. */
    step(run: Run, light: number) {
      const gray = (part: number) => Math.round(255 * part) * 0x10101
      chainsView.tint = gray(0.07 + 0.42 * light)
      // A lamp is as large as a foe and brighter, so it is low until the room is won.
      const isQuiet = isWon(run.rooms[run.at])
      lampBurns += ((isQuiet ? 1 : LAMP_IN_FIGHT) - lampBurns) * LAMP_TURNS_UP
      lampsView.tint = gray((0.1 + 0.9 * light) * lampBurns)
      if (run.freeze > 0) return
      for (const { type } of run.events) {
        if (type === "thud") shakeAll(5)
        if (type === "slam") shakeAll(1.2)
      }
      brush(run.hero)
      for (const foe of run.rooms[run.at].foes) brush(foe)
      for (const { swing, view: lamp } of lamps) {
        if (swing.isStill()) continue
        swing.step()
        lamp.rotation = Math.max(-MOST_TURN, Math.min(MOST_TURN, swing.off()))
      }
      for (const chain of chains) {
        if (chain.swing.isStill()) continue
        chain.swing.step()
        place(chain)
      }
    },
    /** Where the lights of the lamps are now. */
    lights: () =>
      lamps.map(({ x, y, top, isGreen, view: lamp }) => ({
        isGreen,
        x: x - Math.sin(lamp.rotation) * (y - top),
        y: top + Math.cos(lamp.rotation) * (y - top),
      })),
  }
}
