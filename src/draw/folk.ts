import { Container, Graphics } from "pixi.js"
import { CELL, ceilingAbove } from "@/src/sim/grid"
import { homeOf, wayHome } from "@/src/sim/folk/ajar"
import type { Company, Guest } from "@/src/sim/folk/folk"
import { type FolkName, folkOf } from "@/src/sim/folk"
import { atHand } from "@/src/sim/atHand"
import { AT_SUPPER } from "@/src/sim/folk/supper"
import { isEnded, nameOf } from "@/src/sim/folk/tales"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { mix } from "./between"
import { createWall } from "./folk/ajar"
import { createBubble } from "./folk/bubble"
import type { Pose } from "./folk/figure"
import { folkLooks } from "./folk/index"
import { createSlate } from "./folk/slate"
import { createTable } from "./folk/table"
import { createHints } from "./pages/keys"
import type { Hands } from "./pages/page"
import { say } from "./pages/text"
import { turns } from "./turns"

type FolkView = Readonly<{
  view: Container
  /** What is said lies over all that moves. */
  words: Container
  /** The bet that is on. It stays where it is on the screen. */
  slate: Container
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
}>

/** From so near, somebody looks at the hero. */
const LOOKS_WITHIN = 700
/** For so many steps it feels a poke. */
const JOLT = 0.93
/** No words are higher than this. */
const HIGHEST = 70
const SEATS_APART = 140

/** How high the ceiling is over somebody who has stepped aside so far. */
const roofOver = ({ rooms }: Run, { room, x, y }: Guest, aside: number) =>
  y - ceilingAbove(rooms[room].grid, x + aside, y - CELL)

/** One of the folk, as it is seen in this castle. */
const createFigure = (name: FolkName) => {
  const look = folkLooks[name]
  const { view, draw } = look.create()
  /** How far it has stepped aside from the hero, now and a step ago. */
  let aside = 0
  let wasAside = 0
  let side: 1 | -1 = -1
  let jolt = 0
  let wasPoked = 0
  /** What it does, and for how long. This goes on while it talks. */
  let state = ""
  let since = 0

  return {
    view,
    look,
    asideAt: (alpha: number) => mix(wasAside, aside, alpha),
    step({ hero, at }: Run, guest: Guest, isShy: boolean) {
      wasAside = aside
      since = guest.state === state ? since + 1 : 0
      state = guest.state
      const isHere = guest.room === at
      const away = guest.x - hero.x
      // It follows with its eyes, but doesn't turn round for every step.
      const isSeen = isHere && Math.abs(away) < LOOKS_WITHIN
      const turned = Math.abs(away + aside) > 24
      if (isSeen && turned) side = away + aside > 0 ? -1 : 1
      const isClose = isShy && isSeen && Math.abs(hero.y - guest.y) < CELL
      const room = Math.max(0, look.shy - Math.abs(away))
      const wanted = isClose ? (away < 0 ? -room : room) : 0
      aside += (wanted - aside) * 0.14
      if (guest.isPoked > wasPoked) jolt = 1
      wasPoked = guest.isPoked
      jolt = jolt < 0.02 ? 0 : jolt * JOLT
    },
    draw(pose: Omit<Pose, "side" | "jolt" | "aside" | "since">, alpha: number) {
      const { x, y, wasX, wasY } = pose.guest
      const across = mix(wasAside, aside, alpha)
      view.position.set(mix(wasX, x, alpha) + across, mix(wasY, y, alpha))
      view.scale.x = side
      draw({ ...pose, side, jolt, since: since + alpha, aside: across })
    },
  }
}

/** A few words over a head, with no answer to them. */
const createBark = () => {
  const text = say("", 0, 0, { size: 27, wrap: 380 })
  text.alpha = 0
  return {
    view: text,
    show(line: string | null, x: number, y: number) {
      if (line && text.text !== line) text.text = line
      text.alpha = Math.max(0, Math.min(1, text.alpha + (line ? 0.16 : -0.1)))
      if (line) text.position.set(x, Math.max(HIGHEST, y))
    },
  }
}

/** A hand of brass that points to where a lost door belongs. */
const createPointer = () => {
  const g = new Graphics()
  g.poly([-26, -8, 6, -8, 6, -21, 34, 0, 6, 21, 6, 8, -26, 8, -18, 0])
    .fill("#ffd98a")
    .stroke({ color: "#120e24", width: 6, join: "round" })
  g.poly([-14, -5, 9, -5, 9, -13, 26, 0]).fill("#fff4cc")
  return g
}

const FOLLOWS: readonly string[] = [
  "This way! I think. I am a door, not a map.",
  "Not so fast. Hinges.",
  "I can smell plaster!",
]
const HOME = "Oh! It still fits."
const SITS = "I will wait here. I am good at that."
/** It says something now and then, for so long. */
const BARKS_EVERY = 560
const BARK_STEPS = 170

/** What Ajar says on the way, if anything. */
const barkOf = ({ state, steps }: Guest): string | null => {
  if (state === "sits") return SITS
  if (state === "home" && steps < BARK_STEPS) return HOME
  if (state !== "follows" || steps % BARKS_EVERY > BARK_STEPS) return null
  return FOLLOWS[Math.floor(steps / BARKS_EVERY) % FOLLOWS.length]
}

/** Whoever lives in the castle and doesn't fight, and all that is said. */
export const createFolkView = (hands: Hands): FolkView => {
  const figures = new Container()
  const wall = createWall()
  const table = createTable()
  const pointer = createPointer()
  const bubble = createBubble(hands)
  const bark = createBark()
  const hint = createHints(0, 0, 27)
  hint.view.alpha = 0
  const slate = createSlate()
  let company: Company | null = null
  let cast: ReturnType<typeof createFigure>[] = []
  /** It goes on while somebody talks, and all else stands still. */
  let clock = 0

  const begin = (run: Run) => {
    company = run.folk
    for (const { view } of cast) view.destroy({ children: true })
    cast = run.folk.guests.map(({ name }) => createFigure(name))
    figures.removeChildren()
    if (cast.length > 0) figures.addChild(...cast.map(({ view }) => view))
  }

  const middleOf = (run: Run, i: number, alpha: number) => {
    const { x, y, wasX, wasY } = run.folk.guests[i]
    return {
      x: mix(wasX, x, alpha) + cast[i].asideAt(alpha),
      y: mix(wasY, y, alpha) - cast[i].look.high,
    }
  }

  const stepHint = (run: Run) => {
    const near = run.folk.talk || run.ending ? undefined : atHand(run).guest
    const isWanted = near && run.hero.move === "free" && !run.finds.offer
    const words = near ? `Talk to ${nameOf(run.folk.known, near.name)}` : ""
    const isShown = isWanted && turns.ask("talk", "find", words)
    if (near && isShown) {
      const { x, y } = middleOf(run, run.folk.guests.indexOf(near), 1)
      hint.draw([["take", words]], hands.device())
      hint.view.position.set(x, Math.max(HIGHEST, y - 34))
    }
    const { alpha } = hint.view
    hint.view.alpha = Math.max(0, Math.min(1, alpha + (isShown ? 0.12 : -0.2)))
  }

  const stepBark = (run: Run) => {
    const i = run.folk.guests.findIndex(
      (guest) => guest.room === run.at && (guest.isPoked > 0 || barkOf(guest)),
    )
    const guest = run.folk.guests[i]
    if (!guest || run.folk.talk) return bark.show(null, 0, 0)
    const line = guest.isPoked > 0 ? folkOf(guest.name).poked : barkOf(guest)
    if (!line || !turns.ask("bark", "joke", line)) return bark.show(null, 0, 0)
    const { x, y } = middleOf(run, i, 1)
    const lift = hint.view.alpha > 0 ? 76 : 26
    bark.show(line, x, y - lift)
  }

  return {
    view: new Container({
      children: [wall.view, figures, table.view, pointer],
    }),
    words: new Container({ children: [hint.view, bark.view, bubble.view] }),
    slate: slate.view,
    step(run) {
      if (run.folk !== company) begin(run)
      clock += 1
      run.folk.guests.forEach((guest, i) => {
        const isShy = guest.state !== "follows" && guest.state !== "home"
        cast[i].step(run, guest, isShy && guest.state !== AT_SUPPER)
      })
      bubble.step(run.folk, clock)
      slate.step(run)
      stepHint(run)
      stepBark(run)
    },
    draw(run, alpha) {
      // A run that begins from a page may be drawn before its first step.
      if (run.folk !== company) begin(run)
      const { folk, at, rooms } = run
      const { talk, guests } = folk
      const now = clock + alpha
      guests.forEach((guest, i) => {
        const { view, draw } = cast[i]
        view.visible = guest.room === at
        if (!view.visible) return
        const isTalking = talk?.guest === i
        const memory = folk.known[guest.name]
        const isAsked = isTalking && talk.at === talk.lines.length - 1
        draw(
          {
            guest,
            now,
            roof: roofOver(run, guest, cast[i].asideAt(alpha)),
            mood: isTalking ? talk.lines[talk.at].mood : "plain",
            mouth: isTalking ? bubble.mouth() : 0,
            pace: guest.x - guest.wasX,
            chapter: memory?.chapter ?? 0,
            isEnded: !!memory && isEnded(guest.name, memory),
            pointed: isAsked ? talk.chosen - 1 : -1,
          },
          alpha,
        )
      })
      if (talk) {
        const wide = rooms[at].grid[0].length * CELL
        bubble.draw(folk, middleOf(run, talk.guest, alpha), [0, wide], now)
      } else bubble.draw(folk, { x: 0, y: 0 }, [0, 0], now)

      const lost = guests.find(({ name }) => name === "ajar")
      const isLost = !!lost && lost.state !== AT_SUPPER
      const home = isLost ? homeOf(lost) : null
      wall.view.visible = home?.room === at
      if (home) {
        wall.view.position.set(home.x, home.y)
        wall.draw(now)
        // Foes are the brightest things in a room, as long as there are any.
        wall.view.tint = isWon(rooms[at]) ? "#ffffff" : "#6c6884"
      }
      pointer.visible = !!lost && lost.state === "follows" && lost.room === at
      if (lost && pointer.visible) {
        const from = middleOf(run, guests.indexOf(lost), alpha)
        const to = wayHome(run, lost)
        const turn = Math.atan2(to.y - 60 - from.y, to.x - from.x)
        const beat = 6 * Math.sin(now * 0.12)
        pointer.rotation = turn
        pointer.position.set(
          from.x + Math.cos(turn) * (52 + beat),
          from.y + 34 + Math.sin(turn) * (34 + beat),
        )
      }
      const sitters = guests.filter(({ state }) => state === AT_SUPPER)
      table.view.visible = sitters.length > 0 && sitters[0].room === at
      if (table.view.visible) {
        const xs = sitters.map(({ x }) => x)
        table.draw(
          [Math.min(...xs) - SEATS_APART, Math.max(...xs) + SEATS_APART],
          sitters[0].y,
          now,
        )
      }
    },
  }
}
