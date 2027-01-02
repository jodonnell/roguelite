import { chance, clamp01 } from "@/src/draw/between"
import type { Particle, PointData } from "pixi.js"
import type { Box } from "@/src/sim/body"
import { mix } from "../between"
import type { Corner } from "../hud/clear"
import { createPieces } from "./pieces"
import { signsOver } from "../signs"
import { turns } from "../turns"
import { amongFew } from "./few"
import { boxAround, findPlace } from "./place"
import { LETTER_HEIGHT, type LetterPart, type Piece, sparkSheet } from "./sheet"

/*
 * Numbers and words of leaded glass that burst out of a blow. What stops the game
 * for a moment doesn't stop them: that is when they are read.
 */

type Hit = Readonly<{
  /** Whose number it is: quick blows on the same one add up. */
  key: string
  damage: number
  /** The health that the foe has when nothing has hit it yet. */
  health: number
  hasFelled: boolean
  /** Small harm goes on and on: its number doesn't hop, and is small if alone. */
  isQuiet?: boolean
  /** It did little, and so its number is small and gray. */
  isDull?: boolean
  /** It is larger, and has a mark behind it. */
  isCrit?: boolean
  /** Where the blow lands, which way it goes, and where the number should go. */
  from: PointData
  direction: number
  to: PointData
  /** The glass that the foe is made of. */
  colors: readonly string[]
  /** What it must not cover. */
  busy: readonly Box[]
}>

type Say = Readonly<{
  color: string
  size?: number
  busy?: readonly Box[]
}>

type Numbers = Readonly<{
  view: ReturnType<typeof createPieces>["view"]
  /** What a blow takes from a foe. */
  hit: (hit: Hit) => void
  /** What the hero loses: it is written on a heart that breaks, and adds up as well. */
  lose: (damage: number, at: PointData, busy: readonly Box[]) => void
  /** Rises quietly, as nobody is hurt. */
  heal: (health: number, at: PointData) => void
  /** Gold that is lost, with a coin beside it. */
  gold: (gold: number, at: PointData) => void
  say: (words: string, at: PointData, say: Say) => void
  /** `seen` is the corner of the part of the room that is seen. */
  step: (seen: Corner) => void
  draw: (alpha: number) => void
  clear: () => void
}>

type Way = "burst" | "break" | "rise"

type Part = Readonly<{
  particle: Particle
  /** Where it belongs, from the middle of it all, at size 1. */
  x: number
  y: number
  turn: number
  big: number
  /** How it flies away in the end. */
  vx: number
  vy: number
  spin: number
  /** A pane of the star behind a number, which comes and goes before it. */
  isRay?: boolean
}>

type Tag = {
  key: string
  value: number
  way: Way
  from: PointData
  to: PointData
  /** It is this large when it has come to rest. */
  size: number
  /** How much larger it is for a moment, as a part of that. */
  snap: number
  tilt: number
  parts: Part[]
  age: number
  holds: number
  width: number
  /** How much smaller all of it is in a nearer picture. */
  shrink: number
  /** The greatest part of the foe's health that one of its blows took. */
  share: number
  /** One of its blows was a crit. */
  isCrit?: boolean
  /** How many blows it adds up. */
  blows: number
  /** A word, or the star behind a number, that had to make way for something newer. */
  isOver?: boolean
}

const FALL_STEPS = 12
/** By then a word has come to rest. */
const SETTLED_AGE = 6
/** It is where it goes to after so many steps, and as large as it stays. */
const FLY_STEPS = 4
const SNAP_STEPS = 7
const GRAVITY = 0.85
const RAY_STEPS = 15
/** How much each blow adds to the size, and all of them together. */
const GROWN_BY = 0.08
const MOST_GROWN = 0.32
/** How high it hops when another blow is added. */
const HOP = 20

/** From this part of a foe's health on, a blow is more than a scratch. */
const PLAIN_FROM = 0.15
/** And from this on it is mighty, and its number cracks. */
const MIGHTY_FROM = 0.4

const SCRATCH = "#ffffff"
const PLAIN = "#ffe9a0"
const MIGHTY = "#ffc928"
/** Of a blow that did little. */
const GRAY = "#b4b3c2"
const WHITE = "#ffffff"
const LOST = "#ff3b30"
const HEALED = "#8df58a"
const GOLD = "#ffd24a"

/** Of a crit, and one can't miss it. */
const CRIT_SIZE = 1.5
/** Of harm that no blow came with. */
const QUIET_SIZE = 0.5
/** A blow that is hardly one looks like it, and so a great one looks great. */
const SCRATCH_SIZE = 0.68

const RAYS = 9
/** How far they reach to each side, so that they cover nothing either. */
const RAYS_REACH = 84

/** In a nearer picture they stay as large on the screen as they are at this scale. */
const DRAWN_FOR = 1.2
const shrinkAt = ({ scale }: Corner) => Math.min(1, DRAWN_FOR / scale)

/** Large at once, then a little too small, and then as it stays. */
const snapAt = (age: number, snap: number) => {
  const part = clamp01(age / SNAP_STEPS)
  if (part < 0.22) return mix(0.7, 1 + snap, part / 0.22)
  if (part < 0.66) return mix(1 + snap, 0.92, ((part - 0.22) / 0.44) ** 0.8)
  return mix(0.92, 1, (part - 0.66) / 0.34)
}

/** A little too far, and back. */
const flyAt = (age: number) => {
  const left = clamp01(age / FLY_STEPS) - 1
  return 1 + 2.6 * left ** 3 + 1.6 * left ** 2
}

export const createNumbers = (
  font: string,
  /** How many times as large as usual they are. */
  larger: () => number,
): Numbers => {
  const sheet = sparkSheet(font)
  const pieces = createPieces(sheet.petal)
  let tags: Tag[] = []
  let seen: Corner = { x: 0, y: 0, scale: 1 }

  const partOf = (
    piece: Piece,
    tint: string,
    { x = 0, y = 0, turn = 0, big = 1, up = 0, isRay = false } = {},
  ): Part => ({
    particle: pieces.add(piece, tint),
    x,
    y,
    turn,
    big,
    isRay,
    vx: chance(-1.6, 1.6) + x * 0.03,
    vy: chance(-5, -2.5) + up,
    spin: chance(-0.11, 0.11),
  })

  /** Lays letters side by side around the middle. */
  const spell = (words: string, tint: string, isCracked = false) => {
    let width = 0
    for (const letter of words) width += sheet.step(letter)
    const halves: LetterPart[] = isCracked ? ["upper", "lower"] : ["whole"]
    const parts: Part[] = []
    let x = -width / 2
    for (const letter of words) {
      for (const half of halves) {
        const piece = sheet.letter(letter, half) ?? sheet.letter(letter)
        if (!piece) continue
        const aside = half === "upper" ? 0.8 : half === "lower" ? -0.8 : 0
        const up = half === "upper" ? -3 : half === "lower" ? 2.5 : 0
        parts.push(
          partOf(piece, tint, {
            x: x + aside,
            y: LETTER_HEIGHT / 2 + aside * -0.8,
            up,
          }),
        )
      }
      x += sheet.step(letter)
    }
    return { parts, width }
  }

  const remove = (gone: readonly Part[]) => {
    const all = new Set(gone.map(({ particle }) => particle))
    pieces.drop((particle) => all.has(particle))
  }

  const boxesOf = (others: readonly Tag[]): Box[] =>
    others
      .filter(({ age, holds }) => age < holds)
      .map(({ to, width, size }) =>
        boxAround(to, { width: width * size, height: LETTER_HEIGHT * size }),
      )

  const show = (
    { parts, width }: ReturnType<typeof spell>,
    tag: Pick<Tag, "from" | "to"> & Partial<Tag>,
    busy: readonly Box[] = [],
  ) => {
    const shrink = shrinkAt(seen)
    const size = (tag.size ?? 1) * larger() * shrink
    const reach = parts.some(({ isRay }) => isRay) ? RAYS_REACH * shrink : 0
    const box = {
      width: Math.max(width * size + 8, reach * 2),
      height: Math.max(LETTER_HEIGHT * size + 8, reach * 1.5),
    }
    const made: Tag = {
      key: "",
      value: 0,
      share: 0,
      blows: 1,
      way: "burst",
      snap: 0.5,
      tilt: 0,
      age: 0,
      holds: 24,
      ...tag,
      size,
      to: findPlace(
        tag.to,
        box,
        [...busy, ...signsOver(seen), ...boxesOf(tags)],
        seen,
      ),
      width,
      shrink,
      parts,
    }
    tags.push(made)
    return made
  }

  /** It is among the loud things for as long as it lasts, or until it has to go. */
  const isLoud = (tag: Tag, lasts: number) =>
    amongFew({
      isOver: () => tag.age >= lasts || !tags.includes(tag),
      end() {
        tag.isOver = true
      },
    })

  /** Nobody has two numbers: the next blow takes the one that is still there. */
  const takeBack = (key: string) => {
    const known = tags.find((tag) => tag.key === key)
    if (known) {
      tags = tags.filter((tag) => tag !== known)
      remove(known.parts)
    }
    return known
  }

  const placeOf = ({ from, to, age }: Tag, alpha: number) => {
    const part = flyAt(age + alpha)
    return { x: mix(from.x, to.x, part), y: mix(from.y, to.y, part) }
  }

  const hit = ({
    key,
    damage,
    health,
    hasFelled,
    isQuiet = false,
    isDull = false,
    isCrit: isNewCrit = false,
    from,
    direction,
    to,
    colors,
    busy,
  }: Hit) => {
    const known = takeBack(key)
    const value = damage + (known?.value ?? 0)
    // It looks like the greatest of the blows that it adds up.
    const share = Math.max(damage / health, known?.share ?? 0)
    const isCrit = isNewCrit || (known?.isCrit ?? false)
    const isMighty = isCrit || share >= MIGHTY_FROM
    const isScratch = share < PLAIN_FROM
    const color = hasFelled
      ? WHITE
      : isMighty
        ? MIGHTY
        : isDull
          ? GRAY
          : isScratch
            ? SCRATCH
            : PLAIN
    // Each blow that is added makes it larger too, but not without end.
    const blows = (known?.blows ?? 0) + (isQuiet ? 0 : 1)
    const grown = Math.min(MOST_GROWN, Math.max(0, blows - 1) * GROWN_BY)
    const plain = isScratch
      ? SCRATCH_SIZE
      : 0.84 + 0.3 * clamp01((share - PLAIN_FROM) / 0.5)
    const usual = hasFelled ? 1.3 : Math.min(1.22, plain + grown)
    const loud = isCrit ? CRIT_SIZE : usual
    const size = blows === 0 ? QUIET_SIZE : loud
    const holds = hasFelled || isMighty ? 28 : 18
    // One that is there already only counts on, where it is.
    const isCounting = isQuiet && known !== undefined
    const rays = hasFelled
      ? Array.from({ length: RAYS }, (_, i) =>
          partOf(sheet.petal, colors[i % colors.length], {
            turn: ((i + chance(0.3, 0.7)) / RAYS) * Math.PI * 2,
            big: chance(0.8, 1.25),
            isRay: true,
          }),
        )
      : []
    const letters = spell(
      `${Math.max(1, Math.round(value))}${isCrit ? "!" : ""}`,
      color,
      hasFelled || isMighty,
    )
    const made = show(
      { parts: [...rays, ...letters.parts], width: letters.width },
      {
        key,
        value,
        share,
        isCrit,
        blows,
        // The next blow makes it jump where it is.
        from: known ? placeOf(known, 0) : from,
        to: isCounting ? known.to : to,
        age: isCounting ? SNAP_STEPS : 0,
        size,
        snap: hasFelled ? 0.9 : isMighty ? 0.75 : 0.6,
        tilt: direction * 0.07,
        holds: isCounting ? holds + SNAP_STEPS : holds,
      },
      isCounting ? [] : busy,
    )
    if (rays.length > 0) isLoud(made, RAY_STEPS)
  }

  const drawTag = (tag: Tag, alpha: number) => {
    const { parts, size, snap, tilt, way, holds, shrink } = tag
    const age = tag.age + alpha
    const at = placeOf(tag, alpha)
    const falling = Math.max(0, age - holds)
    const left = 1 - clamp01(falling / FALL_STEPS)
    const big = size * (way === "rise" ? 1 : snapAt(age, snap))
    const turn = tilt * (1 + 2 * (1 - clamp01(age / SNAP_STEPS)))
    const cos = Math.cos(turn) * big
    const sin = Math.sin(turn) * big
    const hop =
      tag.blows > 1 ? Math.sin(clamp01(age / SNAP_STEPS) * Math.PI) : 0
    const rise = way === "rise" ? -age * 0.9 : -hop * HOP
    const sink = way === "break" ? clamp01(age / holds) * 10 : 0
    for (const part of parts) {
      const { particle, x, y } = part
      if (part.isRay) {
        const gone = clamp01(age / RAY_STEPS)
        const out = (12 + 26 * (1 - (1 - gone) ** 3)) * shrink
        particle.x = at.x + Math.cos(part.turn) * out
        particle.y = at.y + Math.sin(part.turn) * out
        particle.rotation = part.turn
        particle.scaleX =
          part.big * 1.35 * (0.5 + 0.5 * Math.min(1, age / 3)) * shrink
        particle.scaleY = part.big * 1.3 * (1 - gone) ** 0.7 * shrink
        particle.alpha = gone < 1 && !tag.isOver ? 1 : 0
        continue
      }
      const isFlying = way !== "rise"
      const asideBy = isFlying ? part.vx * falling : 0
      const downBy = isFlying
        ? part.vy * falling + (GRAVITY * falling * falling) / 2
        : 0
      particle.x = at.x + x * cos - y * sin + asideBy
      particle.y = at.y + x * sin + y * cos + downBy + rise + sink
      particle.rotation = turn + (isFlying ? part.spin * falling : 0)
      particle.scaleX = particle.scaleY = big * part.big * (0.4 + 0.6 * left)
      particle.alpha = Math.min(1, left * 2)
    }
  }

  return {
    view: pieces.view,
    hit,
    lose(damage, at, busy) {
      const value = damage + (takeBack("hero")?.value ?? 0)
      // The heart first, as it lies under the number.
      const halves = [
        partOf(sheet.heart.left, LOST, { big: 1.25, x: -1 }),
        partOf(sheet.heart.right, LOST, { big: 1.25, x: 1 }),
      ]
      const { parts } = spell(String(Math.round(value)), WHITE)
      const front = parts.map((part) => ({
        ...part,
        x: part.x * 0.8,
        y: part.y * 0.8,
        big: 0.8,
      }))
      show(
        { parts: [...halves, ...front], width: 110 },
        {
          key: "hero",
          value,
          way: "break",
          from: at,
          to: at,
          size: 0.8,
          snap: 0.6,
          holds: 34,
        },
        busy,
      )
    },
    heal(health, at) {
      show(spell(`+${Math.round(health)}`, HEALED), {
        way: "rise",
        from: { x: at.x, y: at.y + 24 },
        to: at,
        size: 0.72,
        holds: 40,
      })
    },
    gold(gold, at) {
      const { parts, width } = spell(`-${Math.round(gold)}`, GOLD)
      parts.push(partOf(sheet.coin, GOLD, { x: width / 2 + 24, big: 1.5 }))
      show({ parts, width: width + 40 }, { from: at, to: at, size: 0.8 })
    },
    say(words, at, { color, size = 0.6, busy }) {
      // Said again at once, the word that is still there stays for longer.
      const same = tags.find(
        ({ key, age, holds }) => key === words && age < holds,
      )
      if (same) {
        same.age = Math.min(same.age, SETTLED_AGE)
        return
      }
      if (!turns.shout(words)) return
      const made = show(
        spell(words.toLowerCase(), color),
        { key: words, from: at, to: at, size, snap: 0.3 },
        busy,
      )
      isLoud(made, made.holds + FALL_STEPS)
    },
    step(corner) {
      seen = corner
      for (const tag of tags) tag.age += 1
      const isOver = ({ age, holds, isOver, value }: Tag) =>
        age >= holds + FALL_STEPS || (!!isOver && value === 0)
      const over = tags.filter(isOver)
      if (over.length === 0) return
      remove(over.flatMap(({ parts }) => parts))
      tags = tags.filter((tag) => !isOver(tag))
    },
    draw(alpha) {
      for (const tag of tags) drawTag(tag, alpha)
    },
    clear() {
      tags = []
      pieces.drop(() => true)
    },
  }
}
