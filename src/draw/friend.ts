import { Container } from "pixi.js"
import { INHALES_STEPS, YAWN_REACH, YAWNS_STEPS } from "@/src/sim/hidden/friend"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { oldFace, nightcap, shutEyes } from "./furniture/soundSleeper"
import { line, wash } from "./glass/brush"
import { fan } from "./glass/cuts"
import { createHalo } from "./glass/halo"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { ellipse, limb } from "./glass/shapes"
import { giftGlass } from "./furniture/gift"
import { GILT, MILK, PLINTH } from "./secrets/paint"

/** His nightshirt goes on for longer than he does. */
const shirt: Glass = [
  {
    points: [
      -26, -4, 22, -4, 34, 30, 40, 62, 22, 56, 6, 68, -10, 56, -28, 66, -44, 54,
      -38, 26,
    ],
    colors: ["#dce4fc", "#b8c8f0", "#eef2ff"],
    light: 1.02,
    outer: 5,
    inner: 2.2,
    cut: fan(-2, -60, 34),
    painted: { ...MILK, strokes: [wash([-30, 50, 0, 52, 30, 50], 12, 0.4)] },
  },
]
const mouth: Glass = [
  {
    points: ellipse(-8, 8, 15, 17, 22),
    colors: ["#5c2c58"],
    light: 0.7,
    outer: 4,
    painted: {
      ...PLINTH,
      strokes: [line([-14, 16, -2, 16], 5, { paint: "light" })],
    },
  },
]
const candle: Glass = [
  {
    points: limb([0, 0, 0, -22], [6]),
    colors: ["#fff4dc"],
    light: 1.1,
    outer: 3.4,
    painted: MILK,
  },
  {
    points: ellipse(0, 2, 15, 5, 16),
    colors: ["#e8b850"],
    light: 1,
    outer: 3.4,
    painted: GILT,
  },
]
const flame: Glass = [
  {
    points: [0, -20, 5, -8, 0, 0, -5, -8],
    colors: ["#ffe48a"],
    light: 1.6,
    outer: 2,
  },
]
/** What comes out of him: a soft ring that is as wide as it can be felt. */
const drowse: Glass = [
  {
    points: limb(
      Array.from({ length: 41 }, (_, i) => (i / 40) * Math.PI * 2).flatMap(
        (turn) => [Math.cos(turn) * 100, Math.sin(turn) * 100],
      ),
      [5],
    ),
    colors: ["#b8c8ff", "#dcd0ff", "#c4ecff"],
    light: 1.1,
    outer: 0,
    cut: fan(0, 0, 13),
  },
]
const SIZE = 0.62

/** He who was woken comes along behind the hero, with a candle, and is still tired. */
export const createFriendView = () => {
  const cap = createPart(nightcap).view
  const yawning = createPart(mouth).view
  const lids = createPart(shutEyes).view
  const glasses = createPart(giftGlass.spectacles).view
  glasses.position.set(-8, -38)
  glasses.scale.set(0.95)
  const face = new Container({
    children: [createPart(oldFace).view, yawning, lids, glasses, cap],
  })
  const light = createPart(flame).view
  light.position.set(-52, -4)
  const halo = createHalo(flame, 22)
  halo.blendMode = "add"
  halo.tint = 0xffd890
  halo.position.set(-52, -8)
  const holder = createPart(candle).view
  holder.position.set(-52, 20)
  const slippers = createPart(giftGlass.slippers).view
  slippers.position.set(-2, 76)
  slippers.scale.set(0.8)
  const body = new Container({
    children: [slippers, createPart(shirt).view, face, holder, halo, light],
  })
  const rings = [0, 1].map(() => {
    const one = createPart(drowse).view
    one.blendMode = "add"
    return one
  })
  const view = new Container({ children: [...rings, body] })
  view.visible = false
  let facing = 1

  return {
    view,
    step(run: Run) {
      const { friend } = run.hidden
      if (!friend) return
      preloadGlass([shirt, mouth, candle, flame, drowse])
      facing += (run.hero.facing - facing) * 0.12
    },
    draw(run: Run, alpha: number) {
      const { friend, going } = run.hidden
      view.visible = friend !== null && !going
      if (!friend) return
      const time = run.step + alpha
      const { x, y } = placeOf(friend, alpha)
      view.position.set(x, y)
      const age = friend.steps + alpha
      const isIn = friend.state === "inhales"
      const isOut = friend.state === "yawns"
      const drawn = isIn ? Math.min(1, age / INHALES_STEPS) : 0
      const out = isOut ? Math.max(0, 1 - age / YAWNS_STEPS) : 0
      const wide = Math.max(drawn, out)
      // His face looks to the left as it is painted.
      body.scale.set(
        -SIZE *
          (Math.abs(facing) < 0.2 ? 0.2 * Math.sign(facing || 1) : facing),
        SIZE * (1 + drawn * 0.12 - out * 0.05),
      )
      body.rotation = Math.sin(time / 52) * 0.05 - drawn * 0.16 + out * 0.1
      yawning.visible = wide > 0.05
      yawning.scale.set(0.7 + wide * 0.4, 0.3 + wide * 0.9)
      cap.rotation = Math.sin(time / 40) * 0.05 - drawn * 0.1
      light.scale.set(
        1 + Math.sin(time / 5) * 0.08,
        1 + Math.sin(time / 7) * 0.14,
      )
      light.skew.x = -out * 0.7
      halo.alpha = 0.42 + 0.1 * Math.sin(time / 6)
      rings.forEach((one, i) => {
        const part = Math.min(1, Math.max(0, (age - i * 9) / 34))
        one.visible = isOut && part > 0 && part < 1
        one.scale.set((0.1 + 0.9 * part) * (YAWN_REACH / 100))
        one.alpha = (1 - part) * 0.7
      })
    },
  }
}
