import type { Container, PointData } from "pixi.js"
import { clamp } from "@/src/sim/between"
import { mix } from "../../between"
import type { Glass } from "../../glass/paintPart"
import { createPart, type WarmPart } from "../../glass/part"
import { createSpring } from "../../spring"
import type { HeroPose } from "../moves"
import { nearTo } from "./acting"
import type { Face, Seldom } from "./faces"
import type { Moment } from "./life"
import { torque } from "./weight"

/*
 * What hangs loose on a hero: ears, a mane, a beard, a skirt, a lantern. Each has a place
 * that it wants to be in, comes late, and swings past it.
 */

/** Where something loose wants to be: turned, slanted to the side, and how wide. */
type Hang = Readonly<{
  turn?: number
  slant?: number
  wide?: number
  /** A push that it gets in this step, and how far it is flung just now. */
  kick?: number
  flung?: number
}>
/** What it hangs on. */
type Peg = "helm" | "body" | "nearLeg" | "farLeg" | "weapon"
export type Loose = PointData &
  Readonly<{
    glass: Glass
    on: Peg
    /** Behind what it hangs on. */
    isBehind?: boolean
    /** `swung` is how far that has turned in this step. */
    hangs: (moment: Moment, pose: HeroPose, swung: number) => Hang
    stiffness?: number
    damping?: number
    /** It is still where it was when its hero has turned round. */
    isLeftBehind?: boolean
    /** Not seen unless this says so. */
    isShown?: (moment: Moment) => boolean
  }>

const MOST_TURN = 1.9

/** Which way each peg points. Legs don't matter to what hangs there. */
const turnOf = (
  peg: Peg,
  { lean, bodyTurn, helmTurn, weaponTurn }: HeroPose,
) =>
  peg === "helm"
    ? lean + bodyTurn + helmTurn
    : peg === "weapon"
      ? lean + bodyTurn + weaponTurn
      : peg === "body"
        ? lean + bodyTurn
        : 0

export const createLoose = (all: readonly Loose[]) => {
  const hung = all.map(({ glass, x, y, isBehind, ...one }) => {
    const part: WarmPart = createPart(glass)
    part.view.pivot.set(x, y)
    part.view.position.set(x, y)
    if (isBehind) part.view.zIndex = -1
    part.view.visible = !one.isShown
    const { stiffness = 0.22, damping = 0.76 } = one
    const [turn, slant, wide] = [0, 0, 1].map((rest) => ({
      spring: createSpring(rest, { stiffness, damping }),
      was: rest,
      now: rest,
    }))
    return { ...one, glass, part, turn, slant, wide }
  })
  let before: HeroPose | null = null
  return {
    parts: hung.map(({ part, glass, on }) => ({ part, glass, on })),
    hangOn(pegs: Readonly<Record<Peg, Container>>) {
      for (const { part, on } of hung) {
        if (part.view.zIndex < 0) pegs[on].sortableChildren = true
        pegs[on].addChild(part.view)
      }
    },
    /** All of it stands still, as a blow is felt. */
    hold() {
      for (const { turn, slant, wide } of hung) {
        for (const one of [turn, slant, wide]) one.was = one.now
      }
    },
    step(moment: Moment, pose: HeroPose) {
      const last = before ?? pose
      for (const one of hung) {
        const { on, turn, slant, wide } = one
        if (moment.sinceTurn === 0 && one.isLeftBehind) {
          turn.spring.set(-turn.spring.now())
          turn.now = -turn.now
        }
        const swung = nearTo(turnOf(on, pose) - turnOf(on, last), 0)
        const to = one.hangs(moment, pose, swung)
        const aims = [to.turn ?? 0, to.slant ?? 0, to.wide ?? 1]
        turn.spring.kick(to.kick ?? 0)
        ;[turn, slant, wide].forEach((way, i) => {
          way.was = way.now
          way.now = way.spring.step(aims[i])
        })
        turn.now = clamp(turn.now, -MOST_TURN, MOST_TURN) + (to.flung ?? 0)
        if (one.isShown) one.part.view.visible = one.isShown(moment)
      }
      before = pose
    },
    draw(alpha: number) {
      for (const { part, turn, slant, wide } of hung) {
        part.view.rotation = mix(turn.was, turn.now, alpha)
        part.view.skew.x = mix(slant.was, slant.now, alpha)
        part.view.scale.x = mix(wide.was, wide.now, alpha)
      }
    },
  }
}

type Hair = PointData &
  Readonly<{
    glass: Glass
    /** Which way it points from there, and how much it gives way to the air. */
    way: number
    gives: number
    /** How far it is turned by each face. */
    faces?: Partial<Record<Face | Seldom, number>>
  }>

/** Whiskers and the like: they lag behind the head, are blown about, and say how it feels. */
export const hairOn = (hairs: readonly Hair[]): Loose[] =>
  hairs.map(({ glass, x, y, way, gives, faces }, i) => ({
    glass,
    x,
    y,
    on: "helm",
    stiffness: 0.2 - i * 0.012,
    damping: 0.8,
    isLeftBehind: true,
    hangs(moment, _, swung) {
      const { pushX, pushY, ahead, down, time, face } = moment
      const pushed = torque(
        way,
        pushX * 0.05 - ahead * 0.026,
        pushY * 0.05 - down * 0.024,
      )
      const wind = Math.min(1, Math.hypot(ahead, down) / 14)
      const flutter =
        Math.sin(time * (0.055 + wind * 0.5) - i * 1.3) * (0.03 + wind * 0.07)
      return {
        turn:
          (faces?.[face] ?? 0) + clamp((pushed + flutter) * gives, -0.7, 0.7),
        kick: -0.5 * swung * gives,
      }
    },
  }))
