import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { AIMED_STEPS, ATTACKS, isByHand } from "@/src/sim/foes/tallboyarAttacks"
import {
  ASLEEP,
  CUFF,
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
import { WARNING } from "../foes/figure"
import { createHalo } from "../glass/halo"
import { createPart, type Part } from "../glass/part"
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
import { mittens, redMitten } from "../tallboyar/mitten"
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
/** From here on he is as far over as he gets, and will snap back. */
const SNAPS_FROM = 40
const NOBODY = { attack: "", mood: "idle", moodSteps: 0 } as const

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

/** How his mitten is held: turned up, and its thumb spread. */
type Grip = Readonly<{ turn: number; thumb: number; tall: number }>
const GRIPS = {
  /** It feels about for somebody. */
  feels: { turn: 0, thumb: 0.3, tall: 1 },
  /** All of it opens wide, and draws back. */
  opens: { turn: 0, thumb: 1, tall: 1.16 },
  /** It is raised as against a fly. */
  raised: { turn: 0.62, thumb: 0.8, tall: 1.12 },
  flat: { turn: -0.08, thumb: 0.1, tall: 0.86 },
  shut: { turn: 0, thumb: -0.5, tall: 0.94 },
  limp: { turn: -0.42, thumb: 0.2, tall: 0.96 },
} satisfies Record<string, Grip>

/** A mitten in both of its colors: as it is, and as it is about to do harm. */
const createMitten = (which: number) => {
  const dressed = [mittens[which], redMitten].map(({ palm, thumb }) => {
    const finger = createPart(thumb).view
    finger.position.set(4, -22)
    const view = new Container({ children: [createPart(palm).view, finger] })
    return { view, finger }
  })
  const halo = createHalo(mittens[which].palm)
  halo.tint = WARNING
  const view = new Container({
    children: [halo, ...dressed.map((one) => one.view)],
  })
  const now = { ...GRIPS.feels }
  return {
    view,
    hold(grip: Grip, isRed: boolean, time: number) {
      const quick = isRed ? 0.34 : 0.16
      now.turn = mix(now.turn, grip.turn, quick)
      now.thumb = mix(now.thumb, grip.thumb, quick)
      now.tall = mix(now.tall, grip.tall, quick)
      view.rotation = now.turn
      view.scale.set(1, now.tall)
      for (const [i, { view: one, finger }] of dressed.entries()) {
        one.visible = (i === 1) === isRed
        finger.rotation = now.thumb * 0.5
      }
      halo.visible = isRed
      halo.alpha = 0.72 + 0.28 * Math.sin(time * 0.3)
    },
  }
}

/** His cuff is so much smaller than it was painted, and so far behind the mitten. */
const CUFF_SIZE = 0.94
const CUFF_BACK = 30

/** A sleeve that comes from one side, as long as it has to be, and its cuff. */
const createSleeve = (isBridge: boolean, which = 0) => {
  const end = createPart(cuff).view
  end.scale.set(isBridge ? CUFF.height / 84 : CUFF_SIZE)
  end.x = isBridge ? 0 : CUFF_BACK
  const mitten = isBridge ? null : createMitten(which)
  if (mitten) mitten.view.x = CUFF_BACK - 22
  const cloth = createPart(isBridge ? furSleeve : sleeve).view
  cloth.scale.set(HALF_SIZE)
  const edge = createPart(sleeveLip).view
  edge.position.y = -30
  const band = new Container({ children: [cloth, edge] })
  const window = new Graphics()
  band.mask = window
  const hand = new Container({
    children: [...(mitten ? [mitten.view] : []), end],
  })
  const view = new Container({ children: [window, band, hand] })
  let from = NaN
  return {
    view,
    /** From the middle of its cuff to where it comes out of something. */
    draw(
      at: Readonly<{ x: number; y: number; to: number; side: number }>,
      how: Readonly<{
        holds: boolean
        isRed: boolean
        grip: Grip
        /** How much it trembles, from 0 to 1. */
        shakes: number
        time: number
      }>,
    ) {
      const wide = Math.max(1, Math.abs(at.to - at.x) - (mitten ? 30 : 0))
      if (from !== at.to) {
        from = at.to
        window.clear()
        window.rect(0, -SLEEVE_TALL, 1, SLEEVE_TALL * 2.4).fill("#ffffff")
      }
      band.x = mitten ? 30 : 0
      window.x = band.x
      window.scale.x = wide
      const sway = how.holds ? 0 : Math.sin(how.time * 0.2) * 3
      view.position.set(at.x, at.y + sway * (1 - how.shakes))
      view.scale.x = at.side
      // What has gone slack has no edge, as nobody can stand on it.
      edge.visible = how.holds
      cloth.tint = how.holds || isBridge ? 0xffffff : 0xd8d0f0
      hand.rotation = Math.sin(how.time * 1.3) * 0.05 * how.shakes
      mitten?.hold(how.grip, how.isRed, how.time)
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
    ...[...mittens, redMitten].flatMap(({ palm, thumb }) => [palm, thumb]),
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
    const second = createSleeve(false, 1)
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
    const socks = createSocks()
    const view = new Container({
      children: [leaning, ...beams, grab.view, second.view, before, socks.view],
    })
    let time = 0
    let was: Tall = piece.tall ?? ASLEEP
    let now: Tall = was
    let health = Infinity
    let flash = 0

    /** How he holds his hands now, and whether they are about to do harm. */
    const gripOf = (lord: Foe | undefined) => {
      const { attack, mood, moodSteps } = lord ?? NOBODY
      const isReaching = isByHand(attack) && mood !== "rest"
      const isRed =
        isReaching &&
        (mood === "strike" ||
          moodSteps > ATTACKS[attack].windupSteps - AIMED_STEPS)
      if (!isReaching) {
        const isKnot = attack === "gasps" && !!now.other
        return { isRed, grip: isKnot ? GRIPS.shut : GRIPS.limp }
      }
      const isSlap = attack === "slaps"
      if (mood === "strike")
        return { isRed, grip: isSlap ? GRIPS.flat : GRIPS.shut }
      if (isSlap) return { isRed, grip: GRIPS.raised }
      return { isRed, grip: isRed ? GRIPS.opens : GRIPS.feels }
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
        // As he is about to snap back, all that will shake is red.
        const isSnapping =
          lord?.attack === "leans" &&
          (lord.mood === "strike" ||
            (lord.mood === "windup" && lord.moodSteps > SNAPS_FROM))
        drawers.forEach((one, i) => {
          const { y } = DRAWERS[i]
          one.view.visible = isNear(run, y, 0)
          if (!one.view.visible) return
          const isMeant =
            (isMine(i) && isDangerous) || (isSnapping && now.out[i] > 0.5)
          one.draw(
            {
              tall: now,
              feels,
              isMeant,
              isStriking: lord?.mood === "strike",
              isHot: isMeant,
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
          bridge.draw(
            { ...at, side: from > at.x ? 1 : -1 },
            {
              holds: out >= 1,
              isRed: false,
              grip: GRIPS.limp,
              shakes: 0,
              time,
            },
          )
        }
        const { grip, isRed } = gripOf(lord)
        const isKnot = lord?.attack === "gasps" && !!now.other
        for (const [hand, key] of [
          [grab, "sleeve"],
          [second, "other"],
        ] as const) {
          const own = now[key]
          hand.view.visible = !!own
          if (!own) continue
          const old = was[key] ?? own
          const isSame = old.side === own.side
          const at = {
            x: isSame ? mix(old.x, own.x, alpha) : own.x,
            y: isSame ? mix(old.y, own.y, alpha) : own.y,
            to: WALLS[own.side > 0 ? 1 : 0],
            side: own.side,
          }
          const shakes = isRed || isKnot ? 1 : 0
          hand.draw(at, { holds: own.holds > 0, isRed, grip, shakes, time })
        }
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
