import { Container } from "pixi.js"
import { middleOf } from "@/src/sim/body"
import type { GameEvent } from "@/src/sim/events"
import type { Shot, ShotLook } from "@/src/sim/shots"
import type { Room, Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { SHOWN_STEPS } from "./danger/blame"
import { createEdgeMarks } from "./danger/edges"
import { DANGER } from "./danger/hot"
import { createTrails } from "./danger/trails"
import { createWarnings } from "./danger/warnings"
import { preloadHalos } from "./glass/halo"
import { preloadGlass } from "./glass/part"
import type { Corner } from "./hud/clear"
import { shotPictures } from "./shots/index"
import { FRIENDLY, type ShotView } from "./shots/shotView"

type ShotsView = Readonly<{
  /** What the hero has sent, and apart from it what hurts: that is before all else. */
  view: Container
  hot: Container
  step: (run: Run) => void
  /** Finds what has just hit the hero, and keeps it where it is for a while. */
  blame: (
    run: Run,
    hurt: Extract<GameEvent, { type: "heroHurt" }>,
  ) => Shot | null
  /** `seen` is the corner of the part of the room that is seen. */
  draw: (run: Run, alpha: number, seen?: Corner) => void
}>

const canHurt = ({ isFriendly, isDown, damage }: Shot) =>
  !isFriendly && !isDown && damage > 0

/** What hurts is at least as large as the head of a hero, so these are painted larger. */
const BIGGER: Partial<Readonly<Record<ShotLook, number>>> = {
  // It takes a third of a life, so it is as large as a head with a helmet.
  blot: 1.35,
  button: 1.15,
  chip: 1.3,
  down: 1.25,
  note: 1.2,
  ounce: 1.2,
  pip: 1.55,
  quaver: 1.15,
  seed: 1.55,
  shard: 1.15,
}

const SOUP_GLOW = "#ffd45a"

/** What the hero has turned back has a glow of its own. */
const TURNED = "#ffe27a"

/** And so has what it sends itself. */
const SENT: Partial<Readonly<Record<ShotLook, string>>> = {
  charm: FRIENDLY,
  china: FRIENDLY,
  firefly: FRIENDLY,
  flame: FRIENDLY,
  soup: SOUP_GLOW,
  spark: SOUP_GLOW,
}

/** All that flies or burns, cut from glass. */
export const createShotsView = (): ShotsView => {
  const pictures = Object.values(shotPictures)
  preloadGlass([...new Set(pictures.flatMap(({ glass }) => glass))])
  preloadHalos([...new Set(pictures.flatMap(({ halos }) => halos))])
  const view = new Container()
  const burning = new Container()
  const trails = createTrails()
  const marks = createEdgeMarks()
  const warnings = createWarnings()
  const hot = new Container({
    children: [warnings.view, trails.view, burning, marks.view],
  })
  const views = new Map<Shot, ShotView & { isFriendly: boolean }>()
  /** What has just hit the hero stays where it did, for so many steps more. */
  let guilty: { shot: Shot; steps: number; room: Room } | null = null

  return {
    view,
    hot,
    step({ rooms, at }) {
      if (guilty) guilty.steps -= 1
      if (guilty && (guilty.steps <= 0 || guilty.room !== rooms[at]))
        guilty = null
    },
    blame(run, { shot: look }) {
      guilty = null
      const me = middleOf(run.hero)
      const far = ({ x, y, height }: Shot) =>
        Math.hypot(x - me.x, y - height / 2 - me.y)
      const [shot] = [...views.keys()]
        .filter((one) => one.look === look && !one.isFriendly)
        .sort((a, b) => far(a) - far(b))
      if (!shot) return null
      guilty = { shot, steps: SHOWN_STEPS, room: run.rooms[run.at] }
      return shot
    },
    draw(run, alpha, seen) {
      const isOver = guilty && !run.shots.includes(guilty.shot)
      const shots = isOver && guilty ? [...run.shots, guilty.shot] : run.shots
      for (const [shot, shown] of views) {
        // One that was turned back is a danger no more, and looks so.
        const isSame = shot.isFriendly === shown.isFriendly
        if (isSame && shots.includes(shot)) continue
        shown.view.parent?.destroy({ children: true })
        views.delete(shot)
      }
      for (const shot of shots) {
        let shown = views.get(shot)
        if (!shown) {
          const { isFriendly, look } = shot
          const glow = isFriendly ? (SENT[look] ?? TURNED) : DANGER
          shown = { ...shotPictures[look].create(glow), isFriendly }
          views.set(shot, shown)
        }
        // All that hurts is before whatever is ours.
        const place = canHurt(shot) ? burning : view
        const held = shown.view.parent
        if (held?.parent !== place) {
          const holder = new Container()
          const big = canHurt(shot) ? (BIGGER[shot.look] ?? 1) : 1
          holder.scale.set(big)
          holder.addChild(shown.view)
          place.addChild(holder)
          held?.destroy()
        }
        const part = isOver && shot === guilty?.shot ? 1 : alpha
        const { x, y } = placeOf(shot, part)
        shown.view.parent?.position.set(x, y - shot.height / 2)
        shown.view.position.set(0, 0)
        shown.draw(shot, shot.age + part)
      }
      const dangers = shots.filter(canHurt)
      trails.draw(dangers, alpha)
      // What has hit already comes down nowhere.
      warnings.draw(run.shots.filter(canHurt), run)
      if (seen) marks.draw(dangers, run, seen)
    },
  }
}
