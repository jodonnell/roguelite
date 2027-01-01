import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { ATTACKS } from "@/src/sim/foes/tallboyarAttacks"
import {
  ASLEEP,
  CUFF,
  DRAWERS,
  FLOORS,
  asideAt,
  isOpenLock,
  isOut,
  ledgesOn,
  LIP,
  LOCKS,
  SHOULDERS,
  type Tall,
  WALLS,
} from "@/src/sim/foes/tallboyarBody"
import type { Run } from "@/src/sim/state"
import { mix } from "../between"
import { WARNING } from "../foes/figure"
import { createHalo } from "../glass/halo"
import { createPart, type Part } from "../glass/part"
import { INK } from "../look"
import {
  beam,
  BEAM_WIDE,
  broken,
  chests,
  coat,
  cracks,
  cuff,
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
  redKnob,
  shoulder,
  furSleeve,
  sleeve,
  sleeveLip,
  SLEEVE_TALL,
} from "../tallboyar/chest"
import { createDrawer, type Feels } from "../tallboyar/drawers"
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

const feelsOf = (lord: Foe | undefined): Feels => {
  if (!lord) return "gone"
  if (lord.attack === "wake") return "asleep"
  if (lord.attack === "gasps" || lord.attack === "burst") return "worn"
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
      // It rattles a little where it is to be struck next.
      const isNext = tall.storey === storey && !isDone && !isOpen
      cover.x = isNext && time % 90 < 12 ? Math.sin(time * 2.2) * 2.4 : 0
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

/** One of his eyes, up at his head. */
const createEye = (i: number, side: 1 | -1) => {
  const { x, y } = LOCKS[i]
  const ball = createPart(eyeball)
  const hole = createPart(pupil).view
  const cover = createPart(lid)
  // His left is his right, turned over: what is painted once is soon there.
  const hair = createPart(brow).view
  hair.scale.x = side
  // What is over the eye is cut off, as his lid is behind his forehead.
  const edge = new Graphics().circle(0, 0, 43).fill("#ffffff")
  const inside = new Container({
    children: [edge, ball.view, hole, cover.view],
  })
  inside.mask = edge
  const view = new Container({ children: [inside, hair] })
  view.position.set(x, y)
  view.scale.set(HALF_SIZE)
  let down = 46
  let turn = 0
  return {
    view,
    draw(tall: Tall, feels: Feels, flash: boolean, run: Run, time: number) {
      const isOver = tall.left[i] <= 0
      const isShut = isOver || feels === "asleep" || feels === "gone"
      const isBlinking = feels === "calm" && time % 210 < 8
      const isOpen = isOpenLock(tall, i)
      const wanted = isShut || isBlinking ? 44 : feels === "worn" ? 14 : -14
      down = mix(down, isOpen && !isShut && !isBlinking ? -26 : wanted, 0.3)
      turn = mix(
        turn,
        feels === "wild" ? 0.34 : feels === "worn" ? -0.2 : 0.06,
        0.2,
      )
      cover.view.position.y = down - 44
      cover.view.rotation = side * turn * 0.5
      const { hero } = run
      const way = Math.atan2(hero.y - 60 - y, hero.x - x)
      const roll = feels === "worn" ? time * 0.14 * side : way
      hole.position.set(Math.cos(roll) * 13, Math.sin(roll) * 13)
      hair.position.set(0, -56 + Math.max(-7, down * 0.25))
      hair.rotation = side * turn
      ball.flash(flash)
      cover.flash(flash && isOver)
      inside.scale.set(flash ? 1.08 : 1)
    },
  }
}

const createNose = () => {
  const { x, y } = LOCKS[6]
  const knobs = createPart(nose)
  knobs.view.position.set(x, y)
  let swells = 0
  return {
    view: knobs.view,
    draw(tall: Tall, flash: boolean, time: number) {
      swells = mix(swells, tall.left[6] <= 0 ? 1 : 0, 0.1)
      const size = HALF_SIZE * (1 + swells * 0.16 + (flash ? 0.12 : 0))
      knobs.view.scale.set(size)
      knobs.view.rotation = Math.sin(time * 0.8) * (flash ? 0.14 : 0)
      knobs.flash(flash)
    },
  }
}

/** A sleeve that comes from one side, as long as it has to be, and its cuff. */
const createSleeve = (isBridge: boolean) => {
  const halo = createHalo(cuff)
  const end = createPart(cuff).view
  const cloth = createPart(isBridge ? furSleeve : sleeve).view
  cloth.scale.set(HALF_SIZE)
  const edge = createPart(sleeveLip).view
  edge.position.y = -30
  const band = new Container({ children: [cloth, edge] })
  const window = new Graphics()
  band.mask = window
  const hand = new Container({ children: [halo, end] })
  const view = new Container({ children: [window, band, hand] })
  let from = NaN
  return {
    view,
    /** From the middle of its cuff to where it comes out of something. */
    draw(
      at: Readonly<{ x: number; y: number; to: number }>,
      how: Readonly<{
        holds: boolean
        isRed: boolean
        /** From 0, as it gathers, to 1. */
        shakes: number
        time: number
      }>,
    ) {
      const side = at.to > at.x ? 1 : -1
      if (from !== at.to) {
        from = at.to
        window.clear()
        const wide = Math.abs(at.to - at.x)
        window.rect(0, -SLEEVE_TALL, wide, SLEEVE_TALL * 2.4).fill("#ffffff")
      }
      const wide = Math.abs(at.to - at.x)
      window.scale.x = wide / Math.max(1, window.bounds.width)
      const sway = how.holds ? 0 : Math.sin(how.time * 0.2) * 3
      view.position.set(at.x, at.y + sway * how.shakes)
      view.scale.x = side
      // What has gone slack has no edge, as nobody can stand on it.
      edge.visible = how.holds
      cloth.tint = how.holds || isBridge ? 0xffffff : 0xd8d0f0
      hand.rotation = how.isRed ? Math.sin(how.time * 1.3) * 0.05 : 0
      hand.scale.set(CUFF.width / 104)
      halo.visible = how.isRed
      halo.tint = WARNING
      halo.alpha = 0.72 + 0.28 * Math.sin(how.time * 0.3)
    },
  }
}

/** Where a mothball will hit first that comes down here. */
const landsAt = (tall: Tall, x: number, from: number) =>
  Math.min(
    FLOORS[0],
    ...ledgesOn(tall)
      .filter(({ left, right, y }) => x > left && x < right && y > from - 20)
      .map(({ y }) => y),
  )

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
    redKnob,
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
    const ofHead = (glass: Parameters<typeof createPart>[0]): Part => {
      const part = createPart(glass)
      part.view.position.set(MIDDLE, SHOULDERS)
      part.view.scale.set(HALF_SIZE)
      return part
    }
    const shoulders = [19, 20].map((i) => {
      const { left, right, y } = DRAWERS[i]
      const view = createPart(shoulder).view
      view.position.set((left + right) / 2, y)
      return view
    })
    const headGlass = ofHead(face).view
    const hatView = ofHead(hat).view
    const locks = LOCKS.slice(0, 4).map((_, i) => createLock(i))
    const eyes = [createEye(4, -1), createEye(5, 1)]
    const noseView = createNose()
    const whiskers = [-1, 1].map((side, i) => {
      const { view } = ofHead(moustache)
      view.scale.x *= side
      view.position.set(MIDDLE + (i ? 20 : -20), SHOULDERS - 200)
      return view
    })
    const drawers = DRAWERS.map((_, i) => createDrawer(i))
    const bridge = createSleeve(true)
    const grab = createSleeve(false)
    const heights = createHeights()
    // Painted first, as above: the lowest is what one sees on coming in.
    const upper = whole(chests[1], FLOORS[1])
    const lower = whole(chests[0], FLOORS[0])
    const chestViews = [lower, upper]
    /** All that leans with him, measured from the middle of his feet. */
    const leaning = new Container({
      children: [
        ...chestViews,
        coatView,
        heights.view,
        ...shoulders,
        bridge.view,
        ...drawers.slice(0, LIP).map(({ view }) => view),
        headGlass,
        hatView,
        ...eyes.map(({ view }) => view),
        ...whiskers,
        // His lip is the step to all that is above it: nothing hangs over it.
        drawers[LIP].view,
        noseView.view,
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
    const marks = new Graphics()
    const socks = createSocks()
    const view = new Container({
      children: [leaning, ...beams, grab.view, before, marks, socks.view],
    })
    let time = 0
    let was: Tall = piece.tall ?? ASLEEP
    let now: Tall = was
    let health = Infinity
    let flash = 0

    const drawMarks = (tall: Tall, lord: Foe | undefined, run: Run) => {
      marks.clear()
      if (!lord || lord.mood !== "windup") return
      const part = Math.min(1, lord.moodSteps / 30)
      if (lord.attack === "drops" || lord.attack === "leans") {
        // Dust trickles down where they will come, and the place is marked.
        for (const x of tall.falls) {
          const top = run.hero.y - 760
          for (let i = 0; i < 9; i += 1) {
            const y = top + ((i * 97 + time * 11) % 760)
            const aside = Math.sin(i * 2.4) * 15
            marks
              .circle(x + aside, y, 3.5 + (i % 3) * 2)
              .fill({ color: "#efe6ff", alpha: 0.75 * part })
          }
          marks
            .ellipse(x, landsAt(tall, x, run.hero.y), 40 * part, 10 * part)
            .stroke({ color: INK, width: 9 })
            .stroke({ color: WARNING, width: 5 })
        }
      }
      if (lord.attack === "grabs" && tall.sleeve) {
        const { x, y, side } = tall.sleeve
        const isAimed = lord.moodSteps > ATTACKS.grabs.windupSteps - 20
        const to = WALLS[side > 0 ? 0 : 1]
        const from = x - side * 70
        for (let i = 0; i < 24; i += 1) {
          const at = from - side * i * 76
          if ((at - to) * side < 30) break
          marks
            .poly([at, y - 13, at - side * 34, y, at, y + 13])
            .fill({ color: WARNING, alpha: isAimed ? 0.85 : 0.3 })
        }
      }
      if (lord.attack === "leans" && lord.moodSteps > 36) {
        // All that he shakes as he snaps back.
        DRAWERS.forEach(({ left, right, y }, i) => {
          if (!isOut(tall, i) || !isNear(run, y, 0)) return
          const aside = asideAt(tall, y)
          const wide = (right - left) * Math.min(1, (lord.moodSteps - 36) / 40)
          const middle = (left + right) / 2 + aside
          marks
            .moveTo(middle - wide / 2, y - 7)
            .lineTo(middle + wide / 2, y - 7)
            .stroke({ color: WARNING, width: 6, alpha: 0.9, cap: "round" })
        })
      }
    }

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
        if (lord && lord.health < health - 0.01) flash = FLASH_STEPS
        health = lord?.health ?? health
      },
      draw(run, given) {
        const alpha = run.freeze > 0 ? 1 : given
        const lord = lordIn(run)
        const feels = feelsOf(lord)
        const lean = mix(was.lean, now.lean, alpha)
        leaning.skew.x = Math.atan(
          (-lean * asideAt({ lean: 1 }, 0)) / FLOORS[0],
        )
        before.skew.x = leaning.skew.x
        const isMine = (i: number) =>
          lord?.attack === "shuts" && now.which === i
        const isDangerous = lord?.mood === "windup" || lord?.mood === "strike"
        const isSnapping = lord?.attack === "leans" && lord.mood === "strike"
        drawers.forEach((one, i) => {
          const { y } = DRAWERS[i]
          one.view.visible = isNear(run, y, 0)
          if (!one.view.visible) return
          const isMeant = isMine(i) && isDangerous
          one.draw(
            {
              tall: now,
              feels,
              isMeant,
              isStriking: lord?.mood === "strike",
              isHot: isMeant || isSnapping,
              hero: run.hero,
              time: time + i * 31,
              isHeroOn: now.on === i,
            },
            mix(was.out[i], now.out[i], alpha),
          )
        })
        socks.draw(piece.state === "ends" ? piece.steps + alpha : -1)
        const isBusy = feels === "asleep" || lord?.attack === "burst" || !lord
        const isHit = (i: number) => flash > 0 && now.at === i
        locks.forEach((one, i) => {
          one.view.visible = isNear(run, LOCKS[i].y, 0)
          if (one.view.visible) one.draw(now, isBusy, isHit(i), time)
        })
        eyes.forEach((one, i) => one.draw(now, feels, isHit(4 + i), run, time))
        noseView.draw(now, isHit(6), time)
        const breath = Math.sin(time * 0.045) * 0.006
        hatView.scale.set(HALF_SIZE * (1 + breath), HALF_SIZE * (1 - breath))
        whiskers.forEach((one, i) => {
          const huff = feels === "worn" ? Math.sin(time * 0.3) * 0.06 : 0
          one.rotation = (i ? 1 : -1) * (Math.sin(time * 0.03) * 0.03 + huff)
        })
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
          const at = { x: mix(from, x, out), y, to: from }
          bridge.draw(at, { holds: out >= 1, isRed: false, shakes: 0, time })
        }
        grab.view.visible = !!now.sleeve
        if (now.sleeve) {
          const { side, holds } = now.sleeve
          const old = was.sleeve ?? now.sleeve
          const isGrabbing = lord?.attack === "grabs"
          grab.draw(
            {
              x: mix(old.x, now.sleeve.x, alpha),
              y: mix(old.y, now.sleeve.y, alpha),
              to: WALLS[side > 0 ? 1 : 0],
            },
            {
              holds: holds > 0,
              isRed: isGrabbing && isDangerous,
              shakes: 1,
              time,
            },
          )
        }
        drawMarks(now, lord, run)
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
