import { Container, Graphics } from "pixi.js"
import { createHalo } from "@/src/draw/glass/halo"
import { createPart } from "@/src/draw/glass/part"
import type { Lying } from "@/src/sim/gear/bag"
import { PIECE_FALLS } from "@/src/sim/gear/ground"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { printOf } from "./blueprint"
import { BLUES, TIER_COLORS } from "./colors"

type LyingView = Readonly<{
  view: Container
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
}>

const SIZE = 0.5
/** How high over the ground it hangs. */
const HANGS = 92
/** While somebody is still to be fought, it is hardly lit. */
const DIM = 0.45

/** A beam of blue light from above, higher and wider for each tier. */
const drawBeam = (tier: number): Graphics => {
  const [bright, pale] = BLUES
  const high = 430 + tier * 60
  // It is light, so it adds to what is behind it.
  const beam = new Graphics({ blendMode: "add" })
  for (let i = 0; i < 4; i += 1) {
    const wide = (46 + tier * 6) * (1 - i * 0.22)
    const top = high * (1 - i * 0.13)
    // Panes of light, each paler than the one below.
    for (let pane = 0; pane < 5; pane += 1) {
      const [from, to] = [(pane / 5) * top, ((pane + 1) / 5) * top]
      const narrow = (at: number) => wide * (1 - (at / top) * 0.35)
      beam
        .poly([
          -narrow(from),
          -from,
          narrow(from),
          -from,
          narrow(to),
          -to,
          -narrow(to),
          -to,
        ])
        .fill({
          color: i % 2 ? pale : bright,
          alpha: (0.3 + tier * 0.03) * (1 - pane / 5.4),
        })
    }
  }
  const foot = TIER_COLORS[tier][1]
  beam.ellipse(0, 0, 58 + tier * 9, 9).fill({ color: foot, alpha: 0.4 })
  return beam
}

const createOne = (lying: Lying) => {
  const { item, x, y } = lying
  const glass = printOf(item)
  const beam = drawBeam(item.tier)
  const halo = createHalo(glass, 34)
  halo.tint = BLUES[0]
  const picture = new Container({ children: [halo, createPart(glass).view] })
  const glints = new Graphics()
  const view = new Container({ children: [beam, picture, glints], x, y })
  return { view, beam, halo, picture, glints, lying }
}

/** The blueprints that hang in a room, each in a beam of light. */
export const createLyingView = (): LyingView => {
  const view = new Container()
  let shown: ReturnType<typeof createOne>[] = []
  let seen: { run: Run; at: number } | null = null

  const show = (run: Run) => {
    const now = run.gear.lying.filter(({ room }) => room === run.at)
    const isSame =
      seen?.run === run &&
      seen.at === run.at &&
      now.length === shown.length &&
      now.every((lying, i) => lying === shown[i].lying)
    if (isSame) return
    for (const one of shown) one.view.destroy({ children: true })
    shown = now.map(createOne)
    for (const one of shown) view.addChild(one.view)
    seen = { run, at: run.at }
  }

  return {
    view,
    step: show,
    draw(run, alpha) {
      show(run)
      const isQuiet = isWon(run.rooms[run.at])
      const now = run.step + alpha
      for (const { lying, picture, beam, halo, glints } of shown) {
        const { tier } = lying.item
        const age = lying.age + alpha
        const part = Math.min(1, age / PIECE_FALLS)
        // It comes down in its beam, slowly at last, and sways like a sheet.
        const down = 1 - (1 - part) ** 2
        const hang = HANGS + 6 * Math.sin(now * 0.05)
        picture.position.set(
          (1 - down) * 46 * Math.sin(part * 9),
          -hang - (1 - down) * 230,
        )
        // It turns to and fro, so that its glass catches the light.
        const turn = 0.94 + 0.06 * Math.cos(now * 0.04)
        picture.scale.set(SIZE * turn, SIZE)
        picture.rotation =
          (1 - down) * 0.5 * Math.sin(part * 9 + 1) +
          0.05 * Math.sin(now * 0.031) * down
        beam.scale.set(Math.min(1, age / 10), Math.min(1, age / 16))
        const pulse = 0.85 + 0.15 * Math.sin(now * 0.06)
        beam.alpha = pulse * (isQuiet ? 1 : DIM)
        halo.alpha = pulse * (isQuiet ? 0.9 : 0.4)
        glints.clear()
        // The finer it is, the more goes up in the light around it.
        const pale = TIER_COLORS[tier][1]
        for (let i = 0; i < 4 + tier * 3; i += 1) {
          const up = (now * (0.004 + (i % 3) * 0.0012) + i * 0.37) % 1
          const across = Math.sin(i * 2.4 + now * 0.012) * (34 + tier * 6)
          const size = 5 * Math.sin(up * Math.PI)
          const y = -20 - up * (180 + tier * 45)
          glints
            .poly([across, y - size, across + size, y, across, y + size])
            .fill({ color: pale, alpha: isQuiet ? 0.9 : 0.4 })
        }
      }
    },
  }
}
