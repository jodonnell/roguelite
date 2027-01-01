import { Container, Graphics } from "pixi.js"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { canTie } from "@/src/sim/wild/ribbon"
import type { Corner } from "../hud/clear"
import { INK } from "../look"
import { createHints, type Deed } from "../pages/keys"
import type { Hands } from "../pages/page"
import { say } from "../pages/text"
import { STAGE_WIDTH } from "../stage"
import { turns } from "../turns"

/** A key with what it does, if there is one, and a line under it. */
type Hint = Readonly<{
  id: string
  key?: Deed
  does?: string
  more: string
  /** It is said for so many steps at the most, or for as long as it holds. */
  lasts?: number
}>

const FROM_TOP = 250
const USUAL = 420

const KNEELS: Hint = {
  id: "take",
  key: "take",
  does: "Take it along on a ribbon",
  more: "Or strike once more: it falls and leaves its gold.",
}
const FAR: Hint = { id: "far", more: "It gives up. Go to it.", lasts: USUAL }
const IN_FIGHT: readonly Hint[] = [
  {
    id: "lure",
    more: "It still wants to hit you. Stand so that it hits them.",
    lasts: USUAL,
  },
  {
    id: "dash",
    key: "dash",
    does: "It flies after you",
    more: "It knocks down whoever is in the way.",
    lasts: USUAL,
  },
  {
    id: "bat",
    key: "attack",
    does: "Strike it, and it flies ahead",
    more: "You can't hurt it.",
    lasts: USUAL,
  },
]
const SWAP: Hint = { ...KNEELS, does: "Take this one instead" }

const WAITS: Hint = {
  id: "waits",
  key: "attack",
  does: "Begin",
  more: "Your shadow learns what you do in the next 4 seconds.",
}
const LEARNS: Hint = {
  id: "learns",
  more: "Strike, jump, dash: it learns all.",
}
const SHOWS: Hint = {
  id: "shows",
  more: "In each fight it does this again and again, from where you are.",
}
const TOGETHER: Hint = {
  id: "together",
  more: "Hit the same enemy at the same moment: that hurts far more.",
  lasts: USUAL,
}
const ANEW: Hint = {
  id: "anew",
  more: "Hold down in a won room to teach it something else.",
  lasts: USUAL,
}

const ofRibbon = (run: Run): readonly Hint[] => {
  const { wild } = run
  if (!wild) return []
  if (wild.kneeling) return canTie(run) ? [wild.tied ? SWAP : KNEELS] : [FAR]
  if (!wild.tied || isWon(run.rooms[run.at])) return []
  const { known } = wild
  return IN_FIGHT.filter(({ id }) => !(known as string[]).includes(id))
}

const ofAgain = (run: Run): readonly Hint[] => {
  const { again } = run.wild ?? {}
  if (!again || again.mood === "waits") return [WAITS]
  if (again.mood === "learns") return [LEARNS]
  if (again.shows) return [SHOWS]
  return isWon(run.rooms[run.at]) ? [ANEW] : [TOGETHER]
}

/** What has to be known of an idea, one line at a time. */
export const createHintsView = (hands: Hands) => {
  const strip = new Graphics()
  const keys = createHints(0, 0, 32)
  const more = say("", 0, 46, { size: 29 })
  const view = new Container({ children: [strip, keys.view, more], alpha: 0 })
  let of: unknown = null
  /** For how long each was read. */
  let read = new Map<string, number>()

  const show = ({ key, does, more: line }: Hint) => {
    keys.view.visible = !!key
    if (key && does) keys.draw([[key, does]], hands.device())
    more.text = line
    const wide = Math.max(key ? keys.view.width : 0, more.width) + 50
    const top = key ? -32 : 20
    strip.clear().roundRect(-wide / 2, top, wide, 74 - top, 14)
    strip.fill({ color: INK, alpha: 0.78 })
  }

  return {
    view,
    step(run: Run) {
      const { wild } = run
      if (of !== wild) read = new Map()
      of = wild
      const all = !wild
        ? []
        : wild.name === "ribbon"
          ? ofRibbon(run)
          : ofAgain(run)
      const isFree = !run.folk.talk && !run.finds.offer && !run.ending
      const hint = all.find(
        ({ id, lasts = Infinity }) => (read.get(id) ?? 0) < lasts,
      )
      const isShown = !!hint && isFree && turns.ask("wild", "danger", hint.more)
      if (hint && isShown) {
        show(hint)
        read.set(hint.id, (read.get(hint.id) ?? 0) + 1)
      }
      view.alpha = Math.max(
        0,
        Math.min(1, view.alpha + (isShown ? 0.12 : -0.2)),
      )
      view.visible = view.alpha > 0
    },
    place({ x, y, scale }: Corner) {
      view.scale.set(1 / scale)
      view.position.set(x + STAGE_WIDTH / 2 / scale, y + FROM_TOP / scale)
    },
  }
}
