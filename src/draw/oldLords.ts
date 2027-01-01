import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { type OldName, oldIn, olds, ROPE } from "@/src/sim/foes/stenotaphOld"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { clamp01, mix } from "./between"
import { createFoeFigure } from "./foes/figure"
import { eiderdowager } from "./foes/eiderdowager"
import { huffkin } from "./foes/huffkin"
import { tollcrab } from "./foes/tollcrab"

/** They are of ink, as all that he reads out, and glow as it does: they can hurt. */
const INKED = 0xaebcff
const DANGER = "#ff3b2a"
const DARK = "#1a1030"
const ROPED = "#8fa4ff"
const FADES = 14

/** Who does it, with what it was known for, and how large it is written. */
const LORDS = {
  bellows: { kind: "huffkin", glass: huffkin, attack: "barge", size: 0.92 },
  quilt: { kind: "eiderdowager", glass: eiderdowager, attack: "tuck", size: 1 },
  clapper: { kind: "tollcrab", glass: tollcrab, attack: "drop", size: 0.78 },
} as const satisfies Record<
  OldName,
  {
    kind: Foe["kind"]
    glass: Parameters<typeof createFoeFigure>[0]
    attack: string
    size: number
  }
>

type Shown = {
  name: OldName
  foe: Foe
  view: Container
  figure: ReturnType<typeof createFoeFigure>
  light: number
}

/** The lords whom he reads out on his last page, and where each is going to be. */
export const createOldLords = () => {
  const warning = new Graphics()
  const rope = new Graphics()
  const ghosts = new Container({ tint: INKED })
  const view = new Container({ children: [warning, rope, ghosts] })
  let shown: Shown | null = null

  const show = (name: OldName, x: number, y: number): Shown => {
    shown?.view.destroy({ children: true })
    const { kind, glass, attack, size } = LORDS[name]
    const foe = createFoe(kind, 0, x, y)
    Object.assign(foe, { attack, isGrounded: true })
    const figure = createFoeFigure(glass, 1)
    const own = new Container({ children: [figure.view], scale: size })
    ghosts.addChild(own)
    return { name, foe, figure, view: own, light: 0 }
  }

  /** Red is where it hurts, and nothing else. */
  const warn = (him: Foe, run: Run) => {
    const now = oldIn(him)
    if (!now) return
    const { name, old, box } = now
    const { placeAt, width, windupSteps } = olds[name]
    const part = now.isHarmful
      ? 1
      : clamp01(him.moodSteps / (windupSteps * 0.6))
    const alpha = (0.45 + 0.4 * part) * (0.85 + 0.15 * Math.sin(run.step * 0.5))
    if (name === "bellows") {
      const from = now.isHarmful ? now.x : placeAt(old, 0).x
      const to = placeAt(old, 1000).x - old.side * (width / 2)
      const reach = mix(from, to, part)
      const [left, right] = [Math.min(from, reach), Math.max(from, reach)]
      warning
        .rect(left, box.top, right - left, box.bottom - box.top)
        .fill({ color: DANGER, alpha: 0.1 * part })
      warning
        .rect(left, box.bottom - 7, right - left, 9)
        .fill({ color: DANGER, alpha })
      // Which way it will run.
      for (let x = from; (to - x) * -old.side > 40; x -= old.side * 120) {
        if ((reach - x) * -old.side < 0) break
        const tip = x - old.side * 26
        const y = (box.top + box.bottom) / 2
        warning
          .moveTo(x, y - 24)
          .lineTo(tip, y)
          .lineTo(x, y + 24)
          .stroke({ color: DANGER, width: 8, alpha, cap: "round" })
      }
      return
    }
    if (name === "quilt") {
      const x = old.toX - width / 2
      warning.rect(x, old.floor - 7, width, 9).fill({ color: DANGER, alpha })
      warning
        .rect(x, box.bottom, width, Math.max(0, old.floor - box.bottom))
        .fill({ color: DANGER, alpha: 0.12 * part })
      return
    }
    // Light behind him, as the hall is dark there, and within where he hurts.
    const [x, y] = [(box.left + box.right) / 2, (box.top + box.bottom) / 2]
    const [wide, high] = [
      (box.right - box.left) / 2,
      (box.bottom - box.top) / 2,
    ]
    for (const size of [1, 0.84, 0.68, 0.52]) {
      warning
        .ellipse(x, y, wide * size, high * size)
        .fill({ color: DANGER, alpha: 0.17 * part })
    }
    // The way of the clapper, as far as it still has to go.
    for (let i = 0; i <= 22; i += 1) {
      const at = placeAt(old, (i / 22) * 46)
      if (i / 22 > part) break
      warning
        .circle(at.x, at.y - 75, 8)
        .fill({ color: DANGER, alpha: alpha * 0.9 })
    }
  }

  return {
    view,
    step(run: Run, him: Foe | undefined) {
      const now = him && !run.ending ? oldIn(him) : null
      if (now && him) {
        if (shown?.name !== now.name || shown.light <= 0) {
          shown = show(now.name, now.x, now.y)
        }
        const { foe } = shown
        Object.assign(foe, {
          wasX: him.moodSteps <= 1 && !now.isHarmful ? now.x : foe.x,
          wasY: him.moodSteps <= 1 && !now.isHarmful ? now.y : foe.y,
          x: now.x,
          y: now.y,
          facing: now.name === "bellows" ? -now.old.side : foe.facing,
          // She comes down as round as she is.
          mood: now.name === "quilt" ? "windup" : him.mood,
          moodSteps: him.moodSteps,
        })
      }
      if (!shown) return
      shown.light = clamp01(shown.light + (now ? 1 : -1) / FADES)
      shown.figure.step(shown.foe, false)
    },
    draw(run: Run, him: Foe | undefined, alpha: number) {
      warning.clear()
      rope.clear()
      ghosts.visible = !!shown && shown.light > 0
      if (!shown || shown.light <= 0) return
      const { foe, figure, light, name } = shown
      const now = him && !run.ending ? oldIn(him) : null
      if (him && now) warn(him, run)
      const x = mix(foe.wasX, foe.x, alpha)
      const y = mix(foe.wasY, foe.y, alpha)
      const { size } = LORDS[name]
      figure.draw({ ...foe, x: 0, y: 0, wasX: 0, wasY: 0 }, alpha)
      shown.view.position.set(x, y)
      shown.view.rotation = 0
      ghosts.alpha = light * (him?.mood === "strike" ? 1 : 0.86)
      if (name !== "clapper" || !now) return
      // He hangs from it by his house.
      const top = { x: now.old.fold, y: ROPE.top }
      const turn = Math.atan2(x - top.x, y - 60 - top.y)
      shown.view.rotation = -turn
      const end = {
        x: x + Math.sin(-turn) * 190 * size,
        y: y - Math.cos(turn) * 190 * size,
      }
      for (const [width, color] of [
        [15, DARK],
        [7, ROPED],
      ] as const) {
        rope
          .moveTo(top.x, top.y)
          .lineTo(end.x, end.y)
          .stroke({ color, width, alpha: light })
      }
    },
  }
}
