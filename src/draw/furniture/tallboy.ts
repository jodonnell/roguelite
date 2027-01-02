import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import {
  ASLEEP,
  DRAWERS,
  FLOORS,
  asideAt,
  isOpenLock,
  LIP,
  LOCKS,
  SHOULDERS,
  type Tall,
  WALLS,
} from "@/src/sim/foes/tallboyarBody"
import type { Run } from "@/src/sim/state"
import { mix } from "../between"
import { createHalo } from "../glass/halo"
import { createPart } from "../glass/part"
import {
  beam,
  BEAM_WIDE,
  broken,
  chests,
  coat,
  cracks,
  fronts,
  HALF_SIZE,
  hanging,
  insideFor,
  keyhole,
  knob,
  knobBrow,
  knobPupil,
  lock,
  lockLid,
  MIDDLE,
  shoulder,
} from "../tallboyar/chest"
import { createArm } from "../tallboyar/arm"
import { beatOf, plightOf, type Plight } from "../tallboyar/beat"
import { createBrace } from "../tallboyar/brace"
import { createDrawer, type Feels, type Moment } from "../tallboyar/drawers"
import { hands } from "../tallboyar/hand"
import {
  brow,
  eyeball,
  face,
  hat,
  jaw,
  lid,
  moustache,
  nose,
  pupil,
} from "../tallboyar/head"
import { createHeights } from "../tallboyar/heights"
import { createHead, type HeadMoment } from "../tallboyar/headActs"
import { gullet, maws, upperTeeth } from "../tallboyar/maw"
import {
  cuff,
  furSleeve,
  openCuff,
  sleeve,
  sleeveLip,
  SLEEVE_TALL,
} from "../tallboyar/sleeve"
import { createSocks } from "../tallboyar/socks"
import { OPEN_LIGHT } from "../open/sign"
import type { FurnitureLook } from "./figure"

/*
 * The Tallboyar, as large as his hall. What of him holds somebody is furniture, so all of
 * him is drawn here, and he himself is nothing but a name and a will.
 */

const lordIn = (run: Run): Foe | undefined =>
  run.rooms[run.at].foes.find(({ kind }) => kind === "tallboyar")

/** What is farther than this from the hero isn't seen, and needn't be drawn. */
const SEEN = 1250
const FLASH_STEPS = 5
const CUFF_TALL = 92

/** As he wakes his eyes open one pair after the other, from the floor to his hat. */
const WAKES_FOR = 70
const HEAD_AT = SHOULDERS - 250
/** Each of them yawns once it is awake. */
const YAWNS_AFTER = 16
const YAWNS_UNTIL = 56
const wakesAt = (y: number) =>
  (WAKES_FOR * (FLOORS[0] - y)) / (FLOORS[0] - HEAD_AT)

/** How what is so high up in him feels. */
const feelsOf = (lord: Foe | undefined, y: number): Feels => {
  if (!lord) return "gone"
  if (lord.attack === "wake") {
    const awake = lord.moodSteps - wakesAt(y)
    if (awake < 0) return "asleep"
    return awake > YAWNS_AFTER && awake < YAWNS_UNTIL ? "yawns" : "calm"
  }
  if (lord.attack === "gasps" || lord.attack === "burst") return "worn"
  // All of him is giddy once he has snapped back.
  if (lord.attack === "leans" && lord.mood === "rest") return "worn"
  return lord.mood === "windup" || lord.mood === "strike" ? "wild" : "calm"
}

/** Both halves of something of which only the right one is painted. */
const whole = (glass: Parameters<typeof createPart>[0], y: number) => {
  const right = createPart(glass).view
  const left = createPart(glass).view
  left.scale.x = -1
  const view = new Container({ children: [left, right] })
  view.position.set(MIDDLE, y)
  view.scale.set(HALF_SIZE)
  return view
}

/** A lock, its lid and the cracks in it. */
const createLock = (i: number) => {
  const { x, y, storey, height } = LOCKS[i]
  const plate = createPart(lock)
  const wreck = createPart(broken).view
  const marks = cracks.map((glass) => createPart(glass).view)
  const halo = createHalo(lock)
  halo.tint = "#9ffff0"
  const cover = createPart(lockLid).view
  cover.position.y = -height / 2 - 2
  const view = new Container({
    children: [halo, wreck, plate.view, ...marks, cover],
  })
  view.position.set(x, y)
  let open = 0
  return {
    view,
    draw(tall: Tall, isBusy: boolean, flash: boolean, time: number) {
      const left = tall.left[i] * LOCKS.length * (6 / 7)
      const isDone = tall.left[i] <= 0 || tall.storey > storey
      const isOpen = !isBusy && isOpenLock(tall, i)
      open = mix(open, isOpen || isDone ? 1 : 0, 0.34)
      plate.view.visible = !isDone
      wreck.visible = isDone
      marks[0].visible = !isDone && left < 0.7
      marks[1].visible = !isDone && left < 0.36
      // The lid swings up out of the way, and there it stays.
      cover.visible = !isDone
      cover.scale.y = 1 - open * 1.22
      cover.rotation = open * 0.08
      cover.tint = tall.storey === storey ? 0xffffff : 0x8d83b4
      halo.visible = isOpen
      // He gasps: now each blow there does all that it can.
      halo.tint = tall.gasps > 0 ? OPEN_LIGHT : "#9ffff0"
      // As the other is covered, this is where to go.
      const calls = tall.cover ? 1 : 0
      halo.alpha = 0.5 + 0.25 * calls + 0.25 * Math.sin(time * 0.14)
      halo.scale.set(1 + calls * (0.12 + 0.1 * Math.sin(time * 0.14)))
      plate.flash(flash)
      view.scale.set(flash ? 1.06 : 1)
    },
  }
}

/** A sleeve over a lock that has had enough, as far out as it has come, and its cuff. */
const createBridge = () => {
  const end = createPart(openCuff).view
  end.scale.set(CUFF_TALL / 84)
  const cloth = createPart(furSleeve).view
  cloth.scale.set(HALF_SIZE)
  const edge = createPart(sleeveLip).view
  edge.position.y = -30
  const band = new Container({ children: [cloth, edge] })
  const window = new Graphics()
    .rect(0, -SLEEVE_TALL, 1, SLEEVE_TALL * 2.4)
    .fill("#ffffff")
  band.mask = window
  const view = new Container({ children: [window, band, end] })
  return {
    view,
    draw(
      { x, y, to }: Readonly<{ x: number; y: number; to: number }>,
      holds: boolean,
    ) {
      window.scale.x = Math.max(1, Math.abs(to - x))
      view.position.set(x, y)
      view.scale.x = to > x ? 1 : -1
      // What is still on its way has no edge, as nobody can stand on it.
      edge.visible = holds
    },
  }
}

/** Once he is beaten all of him is looked at, and from far away. */
const isNear = (run: Run, y: number, tall: number) =>
  Math.abs(run.hero.y - y) < SEEN + tall || !lordIn(run)

export const tallboy: FurnitureLook = {
  // What is asked for last is painted first, and so the largest of him come at the end.
  glasses: [
    beam,
    ...fronts,
    ...DRAWERS.map((_, i) => insideFor(i)),
    ...hanging,
    knob,
    knobPupil,
    knobBrow,
    keyhole,
    lock,
    lockLid,
    broken,
    ...cracks,
    sleeve,
    furSleeve,
    sleeveLip,
    cuff,
    openCuff,
    ...hands.flatMap(({ mitt, fist, thumb, smear }) => [
      mitt,
      fist,
      thumb,
      smear,
    ]),
    ...maws,
    gullet,
    upperTeeth,
    coat,
    shoulder,
    face,
    hat,
    jaw,
    eyeball,
    pupil,
    lid,
    nose,
    brow,
    moustache,
    chests[1],
    chests[0],
  ],
  create(piece) {
    const coatView = whole(coat, FLOORS[2])
    const shoulders = [19, 20].map((i) => {
      const { left, right, y } = DRAWERS[i]
      const view = createPart(shoulder).view
      view.position.set((left + right) / 2, y)
      return view
    })
    const locks = LOCKS.slice(0, 4).map((_, i) => createLock(i))
    const head = createHead()
    const drawers = DRAWERS.map((_, i) => createDrawer(i))
    const bridge = createBridge()
    const arms = [createArm(0), createArm(1)]
    const brace = createBrace()
    const heights = createHeights()
    // Painted first, as above: the lowest is what one sees on coming in.
    const upper = whole(chests[1], FLOORS[1])
    const lower = whole(chests[0], FLOORS[0])
    const chestViews = [lower, upper]
    /** Whichever of them gapes is in front of the others. */
    const ofChests = new Container({
      children: drawers.slice(0, LIP).map(({ view }) => view),
      sortableChildren: true,
    })
    /** All that leans with him, measured from the middle of his feet. */
    const leaning = new Container({
      children: [
        ...chestViews,
        coatView,
        heights.view,
        ...shoulders,
        bridge.view,
        ofChests,
        ...head.behind,
        // His lip is the step to all that is above it: nothing hangs over it.
        drawers[LIP].view,
        ...head.front,
        ...drawers.slice(LIP + 1).map(({ view }) => view),
      ],
    })
    /** What is to be struck is in front even of a sleeve that lies across it. */
    const before = new Container({ children: locks.map(({ view }) => view) })
    for (const one of [leaning, before]) {
      one.pivot.set(0, FLOORS[0])
      one.position.set(0, FLOORS[0])
    }
    const beams = [FLOORS[1], FLOORS[2], SHOULDERS].map((y) => {
      const count = (WALLS[1] - WALLS[0]) / BEAM_WIDE
      const view = new Container({
        children: Array.from({ length: count }, (_, i) => {
          const one = createPart(beam).view
          one.x = WALLS[0] + i * BEAM_WIDE
          return one
        }),
      })
      view.y = y
      return view
    })
    const socks = createSocks()
    /** A hand that is up to something is in front of all, and a slack one behind his locks. */
    const behindLocks = new Container()
    const beforeLocks = new Container({ children: arms.map((one) => one.view) })
    const view = new Container({
      children: [
        brace.view,
        leaning,
        ...beams,
        behindLocks,
        before,
        beforeLocks,
        socks.view,
      ],
    })
    let time = 0
    let was: Tall = piece.tall ?? ASLEEP
    let now: Tall = was
    let health = Infinity
    let flash = 0

    let beat = beatOf(undefined)
    let plight: Plight = "none"
    /** What he did last, before he lost his breath. */
    let did = ""
    const momentAt = (run: Run, y: number): Moment => ({
      tall: now,
      feels: feelsOf(lordIn(run), y),
      beat,
      hero: run.hero,
      time,
    })
    const headMoment = (run: Run): HeadMoment => ({
      ...momentAt(run, HEAD_AT),
      plight,
      hand: now.sleeve,
      ends: piece.state === "ends" ? piece.steps : -1,
    })

    return {
      view,
      trembling: [],
      step(run) {
        time += 1
        was = now
        now = piece.tall ?? ASLEEP
        flash = Math.max(0, flash - 1)
        heights.step(run)
        const lord = lordIn(run)
        if (lord && lord.health < health - 0.01) {
          flash = FLASH_STEPS
          if (now.at >= 4) head.poke(now.at)
        }
        health = lord?.health ?? health
        beat = beatOf(lord)
        plight = plightOf(lord, now, did)
        if (lord && lord.attack !== "gasps") did = lord.attack
        brace.step()
        arms[0].step(now.sleeve, beat, plight)
        arms[1].step(now.other, beat, plight)
        drawers.forEach((one, i) => {
          const { y } = DRAWERS[i]
          if (isNear(run, y, 0)) one.step(momentAt(run, y))
        })
        if (isNear(run, HEAD_AT, 300)) head.step(headMoment(run))
      },
      draw(run, given) {
        const alpha = run.freeze > 0 ? 1 : given
        const lord = lordIn(run)
        const lean = mix(was.lean, now.lean, alpha)
        leaning.skew.x = Math.atan(
          (-lean * asideAt({ lean: 1 }, 0)) / FLOORS[0],
        )
        before.skew.x = leaning.skew.x
        drawers.forEach((one, i) => {
          const { y } = DRAWERS[i]
          one.view.visible = isNear(run, y, 0)
          if (!one.view.visible) return
          one.draw(momentAt(run, y), mix(was.out[i], now.out[i], alpha), alpha)
        })
        socks.draw(piece.state === "ends" ? piece.steps + alpha : -1)
        const isBusy =
          !lord || lord.attack === "wake" || lord.attack === "burst"
        const isHit = (i: number) => flash > 0 && now.at === i
        locks.forEach((one, i) => {
          one.view.visible = isNear(run, LOCKS[i].y, 0)
          if (one.view.visible) one.draw(now, isBusy, isHit(i), time)
        })
        if (isNear(run, HEAD_AT, 300)) {
          head.draw(headMoment(run), alpha, [isHit(4), isHit(5), isHit(6)])
        }
        chestViews.forEach((one, i) => {
          one.visible = isNear(run, FLOORS[i] - 420, 420)
        })
        const { cover } = now
        bridge.view.visible = !!cover
        if (cover) {
          const { storey, x } = LOCKS[cover.lock]
          const other = LOCKS.find(
            (one, i) => one.storey === storey && i !== cover.lock,
          )
          const y = DRAWERS[LOCKS[cover.lock].by].y + 30
          const from = other?.x ?? x
          const out = mix(was.cover?.out ?? 0, cover.out, alpha)
          bridge.draw({ x: mix(from, x, out), y, to: from }, out >= 1)
        }
        const layer = beat.mood === "rest" ? behindLocks : beforeLocks
        for (const one of arms) {
          if (one.view.parent !== layer) layer.addChild(one.view)
          one.draw(alpha, beat)
        }
        brace.draw(now, beat, alpha)
      },
      lights: () =>
        LOCKS.slice(0, 4).flatMap(({ x, y }, i) =>
          isOpenLock(now, i)
            ? [
                {
                  x,
                  y,
                  color: [0.62, 1, 0.94] as const,
                  reach: 260,
                  strength: 0.5,
                },
              ]
            : [],
        ),
    }
  },
}
