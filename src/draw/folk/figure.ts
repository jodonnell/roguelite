import type { Container } from "pixi.js"
import type { Glass } from "../glass/paintPart"
import type { Guest, Line } from "@/src/sim/folk/folk"

type Mood = Exclude<Line, string>["mood"]

/** How one of the folk is seen in a frame. */
export type Pose = Readonly<{
  guest: Guest
  /** The time in steps. It goes on while somebody talks. */
  now: number
  /** For how many steps it has been doing what it does. */
  since: number
  mood: Mood
  /** How far its mouth is open, from 0 to 1. */
  mouth: number
  /** How much it still feels a poke, from 1 to 0. */
  jolt: number
  /** How far it has stepped aside. What it owns stays where it is. */
  aside: number
  /** The way that it looks: 1 is to the right. */
  side: 1 | -1
  /** How high the ceiling is over its feet. */
  roof: number
  /** How fast it walks, in pixels for each step. */
  pace: number
  /** How many chapters of its tale are told, and whether that is all of it. */
  chapter: number
  isEnded: boolean
  /** Which of its answers is pointed at, from 0 on, or -1. */
  pointed: number
}>

type Figure = Readonly<{
  view: Container
  draw: (pose: Pose) => void
}>

/** What one of the folk looks like. Its feet are at 0, 0, and it looks to the right. */
export type FolkLook = Readonly<{
  /** The light that it throws. None is red. */
  colors: readonly [string, string, string]
  /** Its words hang so high over its feet. */
  high: number
  /** How far it steps aside from the hero, so that both are seen. */
  shy: number
  create: () => Figure
  /** What it gives to the family, within 90 of 0, 0. */
  keepsake: Glass
}>
