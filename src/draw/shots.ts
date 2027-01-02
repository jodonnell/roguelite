import { Container } from "pixi.js"
import { middleOf } from "@/src/sim/body"
import type { GameEvent } from "@/src/sim/events"
import type { Shot, ShotLook } from "@/src/sim/shots"
import type { Room, Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { SHOWN_STEPS } from "./danger/blame"
import { createEdgeMarks } from "./danger/edges"
import { DANGER, hotEdgesOf, leanAhead } from "./danger/hot"
import { createTrails } from "./danger/trails"
import { createWarnings } from "./danger/warnings"
import { SHOT_COLORS } from "./effects/shotColors"
import { preloadHalos } from "./glass/halo"
import { preloadGlass } from "./glass/part"
import type { Corner } from "./hud/clear"
import { shotPictures } from "./shots/index"
import { createHolder } from "./shots/holder"
import { createShotPieces } from "./shots/pieces"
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
  chip: 1.3,
  note: 1.2,
  ounce: 1.2,
  pip: 1.55,
  quaver: 1.15,
  seed: 1.55,
}

/** What hangs there crumbles before it falls: so long before, and so often. */
const COMING = 26
const CRUMB_EVERY = 5

const STILL = { x: 0, y: 0 }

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
  const pieces = createShotPieces()
  view.addChild(pieces.view)
  type Shown = ShotView & {
    isFriendly: boolean
    holder: ReturnType<typeof createHolder>
    edges: readonly Container[]
  }
  const views = new Map<Shot, Shown>()
  let here: Room | null = null
  /** What has just hit the hero stays where it did, for so many steps more. */
  let guilty: { shot: Shot; steps: number; room: Room } | null = null

  return {
    view,
    hot,
    step({ rooms, at, shots, events }) {
      if (here !== rooms[at]) pieces.clear()
      here = rooms[at]
      pieces.step()
      for (const { look, x, y, gravity, waits = 0, age, isFriendly } of shots) {
        const isComing = waits - age > 0 && waits - age < COMING
        const isNow = Math.floor(age) % CRUMB_EVERY === 0
        if (isComing && isNow && gravity > 0 && !isFriendly)
          pieces.crumble({ x, y }, SHOT_COLORS[look])
      }
      const isBurst = events.some(({ type }) => type === "burst")
      for (const [shot, { view: picture }] of isBurst ? views : []) {
        const isGone = events.some(
          (event) => event.type === "burst" && event.shot === shot.look,
        )
        if (isGone && !shots.includes(shot)) pieces.burst(picture, shot)
      }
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
        shown.holder.view.destroy({ children: true })
        views.delete(shot)
      }
      for (const shot of shots) {
        let shown = views.get(shot)
        if (!shown) {
          const { isFriendly, look } = shot
          const glow = isFriendly ? (SENT[look] ?? TURNED) : DANGER
          const picture = shotPictures[look].create(glow)
          const holder = createHolder(picture.view, look)
          shown = { ...picture, isFriendly, holder, edges: [] }
          views.set(shot, shown)
          // Something has just let go of it.
          if (canHurt(shot) && shot.age <= 1 && !shot.waits)
            pieces.fire(
              { x: shot.x, y: shot.y - shot.height / 2 },
              shot,
              SHOT_COLORS[look],
            )
        }
        // All that hurts is before whatever is ours.
        const isHot = canHurt(shot)
        const { holder } = shown
        const place = isHot ? burning : view
        if (holder.view.parent !== place) {
          holder.grow(isHot ? (BIGGER[shot.look] ?? 1) : 1)
          place.addChild(holder.view)
        }
        const part = isOver && shot === guilty?.shot ? 1 : alpha
        const { x, y } = placeOf(shot, part)
        holder.view.position.set(x, y - shot.height / 2)
        shown.view.position.set(0, 0)
        shown.draw(shot, shot.age + part)
        holder.draw(shot, part)
        if (shown.edges.length === 0) shown.edges = hotEdgesOf(shown.view)
        const isStill = (shot.waits ?? 0) > shot.age
        leanAhead(
          shown.edges,
          place,
          isStill ? STILL : { x: shot.vx, y: shot.vy },
        )
      }
      const dangers = shots.filter(canHurt)
      trails.draw(dangers, alpha)
      // What has hit already comes down nowhere.
      warnings.draw(run.shots.filter(canHurt), run)
      if (seen) marks.draw(dangers, run, seen)
    },
  }
}
