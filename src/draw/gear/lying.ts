import { Container, Graphics } from "pixi.js"
import type { Corner } from "../hud/clear"
import { createHalo } from "@/src/draw/glass/halo"
import { createPart } from "@/src/draw/glass/part"
import { createHints } from "@/src/draw/pages/keys"
import type { Hands } from "@/src/draw/pages/page"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { CELL } from "@/src/sim/grid"
import type { Lying } from "@/src/sim/gear/bag"
import { atHand } from "@/src/sim/atHand"
import { PIECE_FALLS } from "@/src/sim/gear/ground"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { createLinger, turns } from "../turns"
import { textIn } from "../words"
import { createCard } from "./card"
import { TIER_COLORS } from "./colors"
import { badgeOf, pictureOf } from "./index"
import { type Item, setOf } from "@/src/sim/gear"

type LyingView = Readonly<{
  view: Container
  /** Its cards lie over all else that is in the room. */
  cards: Container
  step: (run: Run) => void
  draw: (run: Run, alpha: number, seen: Corner) => void
}>

const SIZE = 0.52
/** How high over the ground it hangs. */
const HANGS = 76
/** From so near, its card is shown. */
const READ_WITHIN = 210
const READ_UP = 150
/** A card is over the head of whoever stands there, hat and all. */
const TALLEST_HERO = 205
/** A card lets whoever jumps up behind it be seen. */
const BEHIND = 0.2
/** What was just taken off is not told of for so long, unless one comes back to it. */
const LEFT_FOR = 150
const LEFT_BEHIND = 120
/** It keeps clear of the edges of the picture, and of what is written there. */
const EDGE = { x: 24, top: 24, bottom: 74 }
/** While somebody is still to be fought, it is hardly lit. */
const DIM = 0.3

/** A beam of light from above, higher and wider for each tier. */
const drawBeam = (tier: number): Graphics => {
  const [bright, pale] = TIER_COLORS[tier]
  const high = 190 + tier * 75
  // It is light, so it adds to what is behind it.
  const beam = new Graphics({ blendMode: "add" })
  for (let i = 0; i < 4; i += 1) {
    const wide = (34 + tier * 7) * (1 - i * 0.22)
    const top = high * (1 - i * 0.13)
    // Panes of light, each paler than the one below.
    for (let pane = 0; pane < 5; pane += 1) {
      const [from, to] = [(pane / 5) * top, ((pane + 1) / 5) * top]
      const narrow = (at: number) => wide * (1 - (at / top) * 0.35)
      beam
        .poly([
          -narrow(from),
          -from,
          narrow(from),
          -from,
          narrow(to),
          -to,
          -narrow(to),
          -to,
        ])
        .fill({
          color: i % 2 ? pale : bright,
          alpha: (0.2 + tier * 0.03) * (1 - pane / 5.4),
        })
    }
  }
  beam.ellipse(0, 0, 46 + tier * 9, 9).fill({ color: pale, alpha: 0.4 })
  return beam
}

const createOne = (lying: Lying, run: Run) => {
  const { item, x, y } = lying
  const { tier } = item
  const glass = pictureOf(item)
  const beam = drawBeam(tier)
  const halo = createHalo(glass, 34)
  halo.tint = TIER_COLORS[tier][0]
  const picture = new Container({ children: [halo, createPart(glass).view] })
  const badge = createPart(badgeOf(setOf(item.piece))).view
  badge.scale.set(0.15)
  const glints = new Graphics()
  const view = new Container({ children: [beam, picture, glints, badge] })
  view.position.set(x, y)
  const card = createCard(run, item)
  card.view.alpha = 0
  const said = textIn(card.view)
  const seen = { view, beam, halo, picture, badge, glints }
  return { ...seen, lying, item, card, said, x, y }
}
type One = ReturnType<typeof createOne>

/** The pieces that lie in a room, each in a beam of light, and their cards. */
export const createLyingView = (hands: Hands): LyingView => {
  const view = new Container()
  const cards = new Container()
  const hints = createHints(0, 0, 28)
  let shown: One[] = []
  let seen: { run: Run; at: number; worn: unknown; weapon: unknown } | null =
    null
  let readable: One | null = null
  /** What was taken off a moment ago, so that the new thing has its moment. */
  let left: { item: unknown; until: number } | null = null
  const lingers = createLinger()
  const read = new WeakSet<Item>()

  const here = ({ gear, at }: Run) =>
    gear.lying.filter(({ room }) => room === at)
  const isShown = (run: Run) => {
    const now = here(run)
    return (
      seen?.run === run &&
      seen.at === run.at &&
      seen.worn === run.gear.worn &&
      seen.weapon === run.weapon &&
      now.length === shown.length &&
      now.every(({ item }, i) => item === shown[i].item)
    )
  }
  const show = (run: Run) => {
    if (seen?.run === run && seen.at === run.at) {
      const before = shown.map(({ item }) => item)
      const now = here(run).find(({ item }) => !before.includes(item))
      const isSwapped = seen.worn !== run.gear.worn && now
      if (isSwapped) left = { item: now.item, until: run.step + LEFT_FOR }
    }
    for (const { view: one, card } of shown) {
      if (hints.view.parent === card.view) card.view.removeChild(hints.view)
      one.destroy({ children: true })
      card.view.destroy({ children: true })
    }
    shown = here(run).map((lying) => createOne(lying, run))
    for (const { view: one, card } of shown) {
      view.addChild(one)
      cards.addChild(card.view)
    }
    seen = { run, at: run.at, worn: run.gear.worn, weapon: run.weapon }
    readable = null
  }

  /** The nearest that is near enough to be read, once the fight is over. */
  const findReadable = (run: Run): One | null => {
    const { hero, finds, rooms, at } = run
    if (finds.offer || run.ending || !isWon(rooms[at])) return null
    const awayOf = ({ x }: One) => Math.abs(x - hero.x)
    const within = Math.abs(hero.vx) < 1 ? atHand(run).piece : undefined
    const near = shown.filter(
      (one) =>
        // Known already, it is read again only by whoever stops in front of it.
        (!read.has(one.item) || one === readable || one.lying === within) &&
        left?.item !== one.item &&
        // Nobody reads in the middle of a jump, but may go on reading.
        (hero.isGrounded || one === readable) &&
        one.lying.age >= PIECE_FALLS &&
        awayOf(one) < READ_WITHIN &&
        Math.abs(one.y - hero.y) < READ_UP,
    )
    return near.sort((a, b) => awayOf(a) - awayOf(b))[0] ?? null
  }

  const forget = ({ step, hero }: Run) => {
    const one = shown.find(({ item }) => item === left?.item)
    const isAway = !one || Math.abs(one.x - hero.x) > LEFT_BEHIND
    if (left && (isAway || step > left.until)) left = null
  }

  const isBehind = (
    { card: { view: card, width, height } }: One,
    { hero }: Run,
  ) =>
    Math.abs(hero.x - card.x - width / 2) < (width + hero.width) / 2 &&
    hero.y - TALLEST_HERO * 0.8 < card.y + height &&
    hero.y > card.y

  const placeCard = ({ card, x, y }: One, run: Run, corner: Corner) => {
    const wide = run.rooms[run.at].grid[0].length * CELL
    // The camera may be nearer to the room, or farther from it.
    const [width, height] = [STAGE_WIDTH, STAGE_HEIGHT].map(
      (size) => size / corner.scale,
    )
    const least = Math.max(0, corner.x) + EDGE.x
    const most = Math.min(wide, corner.x + width) - EDGE.x - card.width
    const top = corner.y + EDGE.top
    const over = y - TALLEST_HERO - card.height - 26
    // Under a low ceiling it is beside the hero, on the side with more room.
    const isRight = x - corner.x < width / 2
    const aside = isRight ? x + 130 : x - 130 - card.width
    const isOver = over >= top
    card.view.position.set(
      Math.max(least, Math.min(most, isOver ? x - card.width / 2 : aside)),
      isOver
        ? over
        : Math.max(
            top,
            Math.min(
              corner.y + height - EDGE.bottom - card.height,
              y - card.height - 20,
            ),
          ),
    )
  }

  return {
    view,
    cards,
    step(run) {
      if (!isShown(run)) show(run)
      forget(run)
      const near = findReadable(run)
      const isRead =
        lingers(near?.item, run.step) &&
        !!near &&
        turns.ask("lying", "find", near.said)
      if (readable && !isRead) read.add(readable.item)
      readable = isRead ? near : null
      for (const one of shown) {
        const { alpha } = one.card.view
        const most = isBehind(one, run) ? BEHIND : 1
        const wanted = one === readable ? most : 0
        const by = Math.max(-0.22, Math.min(0.16, wanted - alpha))
        one.card.view.alpha = alpha + by
        one.card.view.visible = one.card.view.alpha > 0
      }
      if (!readable) return
      const { card } = readable
      if (hints.view.parent !== card.view) card.view.addChild(hints.view)
      hints.view.position.set(card.width / 2, card.footY)
      hints.view.alpha = atHand(run).piece === readable.lying ? 1 : 0.45
      hints.draw(
        [["take", readable.item.isOwn ? "Take it back" : "Put it on"]],
        hands.device(),
      )
    },
    draw(run, alpha, corner) {
      if (!isShown(run)) show(run)
      const isQuiet = isWon(run.rooms[run.at])
      const now = run.step + alpha
      for (const one of shown) {
        const { lying, picture, beam, halo, badge, glints, item } = one
        const age = lying.age + alpha
        const part = Math.min(1, age / PIECE_FALLS)
        // It comes down in its beam, slowly at last.
        const down = 1 - (1 - part) ** 2
        const hang = HANGS + 5 * Math.sin(now * 0.05)
        picture.position.set(0, -hang - (1 - down) * 210)
        picture.scale.set(SIZE * (0.6 + 0.4 * down))
        picture.rotation =
          (1 - down) * -2.4 + 0.05 * Math.sin(now * 0.031) * down
        beam.scale.set(Math.min(1, age / 10), Math.min(1, age / 16))
        const pulse = 0.85 + 0.15 * Math.sin(now * 0.06)
        beam.alpha = pulse * (isQuiet ? 1 : DIM)
        halo.alpha = pulse * (isQuiet ? 0.85 : 0.3)
        badge.position.set(48, -hang + 36)
        badge.alpha = down
        glints.clear()
        // The finer it is, the more goes up in the light around it.
        const pale = TIER_COLORS[item.tier][1]
        for (let i = 0; i < 2 + item.tier * 3; i += 1) {
          const up = (now * (0.004 + (i % 3) * 0.0012) + i * 0.37) % 1
          const across = Math.sin(i * 2.4 + now * 0.012) * (24 + item.tier * 6)
          const size = 5 * Math.sin(up * Math.PI)
          const y = -20 - up * (140 + item.tier * 45)
          glints
            .poly([across, y - size, across + size, y, across, y + size])
            .fill({ color: pale, alpha: isQuiet ? 0.9 : 0.35 })
        }
      }
      if (readable) placeCard(readable, run, corner)
    },
  }
}
