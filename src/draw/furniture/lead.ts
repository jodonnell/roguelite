import { Container, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import { lampOf } from "@/src/sim/hidden/leadLamp"
import type { Piece } from "@/src/sim/furniture/piece"
import type { Run } from "@/src/sim/state"
import { mix } from "../between"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { words } from "../words"
import type { FurnitureFigure } from "./figure"
import { LANTERN } from "./lantern"

/*
 * A thing that is only lead, and is glass exactly where the light of a small lamp falls
 * on it. It is the same light as the one under the bed.
 */

const SIZE = 0.62
const REACH = { away: 88, over: 236 }
const SAYS_STEPS = 260
const LEAD = { tint: "#8f98d8", alpha: 0.3 }

/** The same picture with nothing in its frames, if only faintly. */
const bare = (glass: Glass): Glass =>
  glass.map((pane) => ({
    ...pane,
    colors: ["#5a5aa8"],
    light: 0.5,
    painted: { strokes: [] },
  }))

type How = Readonly<{
  /** All of it, with the foot at 0. */
  glass: Glass
  says: (what: string, run: Run) => string | null
  /** It isn't there any more. */
  isGone?: (run: Run) => boolean
  burns: (run: Run) => boolean
}>

export const bareOf = (glass: Glass) => bare(glass)

export const createLead = (
  piece: Piece,
  { glass, says, isGone = () => false, burns }: How,
): FurnitureFigure => {
  const outline = createPart(bare(glass)).view
  outline.tint = LEAD.tint
  const lit = createPart(glass).view
  const mask = new Graphics()
  lit.mask = mask
  const pool = new Graphics()
  const cord = new Graphics()
  const halo = createHalo(LANTERN)
  halo.tint = "#ffcf70"
  const lantern = createPart(LANTERN).view
  const lamp = new Container({ children: [halo, lantern] })
  lamp.scale.set(SIZE)
  const line = words("", piece.x, piece.y - 5.4 * CELL, {
    size: 34,
    color: "#fff0c8",
    hasEdge: true,
    wrap: 620,
  })
  const thing = new Container({ children: [outline, lit, mask] })
  thing.position.set(piece.x, piece.y)
  const view = new Container({ children: [thing, pool, cord, lamp] })
  let since = SAYS_STEPS
  let sways = 0
  let time = 0
  let share = 0
  let reach = 0

  return {
    view,
    front: new Container({ children: [line] }),
    trembling: [],
    step() {
      since += 1
      time += 1
      sways *= 0.96
    },
    told({ what }, run) {
      if (what === "rings" || what === "cold") {
        sways = run.hero.facing * 0.4
      }
      const said = says(what, run)
      if (!said) return
      line.text = said
      since = 0
    },
    draw(run, alpha) {
      const turn = mix(piece.wasTurn, piece.turn, alpha)
      const { x, y } = lampOf({ ...piece, turn })
      const isBurning = burns(run)
      const isThere = !isGone(run)
      share = turn
      reach = isBurning ? mix(REACH.away, REACH.over, turn) : 0
      thing.visible = isThere
      outline.alpha = LEAD.alpha
      lamp.position.set(x, y)
      lamp.rotation =
        Math.sin((time + alpha) * 0.12) * sways +
        (piece.wasTurn - piece.turn) * 3
      halo.visible = isBurning
      halo.alpha = 0.7 + 0.12 * Math.sin((time + alpha) * 0.19)
      lantern.tint = isBurning ? "#ffffff" : "#565078"
      cord.clear()
      cord
        .moveTo(piece.x + 40, piece.y - 5 * CELL)
        .lineTo(x, y - 40)
        .stroke({ color: "#2a1438", width: 7 })
        .moveTo(piece.x + 40, piece.y - 5 * CELL)
        .lineTo(x, y - 40)
        .stroke({ color: "#a87c4a", width: 3 })
      pool.clear()
      mask.clear()
      if (reach > 0) {
        pool
          .circle(x, y, reach)
          .fill({ color: "#ffe2a0", alpha: 0.12 })
          .stroke({ color: "#ffe6a4", width: 3.5, alpha: 0.5 })
        mask.circle(x - piece.x, y - piece.y, reach).fill("#ffffff")
      }
      lit.visible = reach > 0
      line.alpha = Math.max(
        0,
        Math.min(1, since / 12, (SAYS_STEPS - since) / 30),
      )
    },
    lights: () =>
      reach > 0
        ? [
            {
              ...lampOf(piece),
              reach: 260 + share * 260,
              color: [1, 0.82, 0.5],
              strength: 0.6 + share * 0.6,
            },
          ]
        : [],
  }
}
