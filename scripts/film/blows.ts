import { statsOf } from "@/src/sim/heirs"
import { heroes, type HeroName } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import type { FoeName } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { weaponNames, weaponOf } from "@/src/sim/weapons/rack"
import type { Run } from "@/src/sim/state"
import type { WeaponName } from "@/src/sim/weapons"
import { film } from "./camera"
import { alone, inRoom, put } from "./stage"

/*
 * The moment of a hit, of every hero and weapon on a small, a middling and a great foe.
 * `scripts/blows.mjs` opens this page, and lays what it hands over side by side.
 */

type Blow = Readonly<{
  hero: HeroName
  weapon?: WeaponName
  /** How far off the foe is, in cells from its edge. */
  away?: number
  /** It is held so many cells up, as if it stood on a ledge there. */
  up?: number
  press?: (at: number, run: Run) => Partial<Input>
  /** Which of its hits is looked at, if not the first. */
  hit?: number
  /** What the foe has left, if the blow is to fell it. */
  health?: number
}>

/** Nobody hits any more after so many steps, so that the next film begins afresh. */
const TAPS = 130

const tapAt = (from: number, every = 24) => ({
  press: (at: number) => ({
    attack: at >= from && at < TAPS && (at - from) % every < 3,
  }),
})
const holdFor = (steps: number) => ({
  press: (at: number) => ({ attack: at >= 6 && at < 6 + steps }),
})
const PLAIN = tapAt(6)
const upwards =
  (press: (at: number) => Partial<Input>) =>
  (at: number): Partial<Input> => ({ ...press(at), up: true })
const HEROES = Object.keys(heroes) as HeroName[]
/** A gallop, with the lance down. */
const GALLOP = (at: number): Partial<Input> => ({
  spell: at === 4,
  right: at > 3 && at < 60,
})

const OWN: Readonly<Record<string, Blow>> = {
  "bellguard first": { hero: "bellguard" },
  "bellguard third": { hero: "bellguard", hit: 3, ...tapAt(6, 12) },
  "grandmother tip": { hero: "grandmother", away: 2.6 },
  "magpie stab": { hero: "magpie", away: 0.6, ...tapAt(6, 10) },
  "miller shove": { hero: "miller", away: 1 },
  "miller heave": { hero: "miller", away: 1, ...holdFor(16) },
  "miller quake": { hero: "miller", away: 1, ...holdFor(70) },
  "foxglove small": { hero: "foxglove", away: 3 },
  "foxglove large": { hero: "foxglove", away: 3, ...holdFor(60) },
  "doorward key": { hero: "doorward" },
  "warhorse kick": { hero: "warhorse", away: 1 },
  "warhorse lance": { hero: "warhorse", away: 9, press: GALLOP },
  "angler oar": { hero: "angler" },
  "beekeeper bees": { hero: "beekeeper", hit: 2 },
  "bellguard fells": { hero: "bellguard", health: 1 },
  "magpie fells": { hero: "magpie", health: 1, away: 0.6 },
  "warhorse fells": { hero: "warhorse", health: 1, away: 1 },
  ...Object.fromEntries(
    HEROES.map((hero) => [
      `${hero} up`,
      { hero, up: 3, press: upwards(PLAIN.press) },
    ]),
  ),
  "bellguard third up": {
    hero: "bellguard",
    up: 3,
    hit: 3,
    press: upwards(tapAt(6, 12).press),
  },
  "miller quake up": {
    hero: "miller",
    up: 3,
    press: upwards(holdFor(70).press),
  },
  plunge: {
    hero: "bellguard",
    away: -1,
    press: (at) => ({
      jump: at >= 4 && at < 24,
      down: at > 24,
      attack: at >= 30 && at < 33,
    }),
  },
}
const AWAY: Partial<Record<WeaponName, number>> = {
  woodpecker: 0.6,
  steeple: 9,
  pretzel: 2,
  weathercock: 2.6,
}
const blows: Readonly<Record<string, Blow>> = {
  ...OWN,
  ...Object.fromEntries(
    weaponNames.map((weapon) => [
      weapon,
      {
        hero: weaponOf(weapon).hero,
        weapon,
        away: AWAY[weapon],
        ...(weapon === "steeple" && { press: GALLOP }),
        ...(weapon === "woodpecker" && tapAt(6, 10)),
        ...(weapon === "clapper" && holdFor(60)),
        ...(weapon === "rollingPin" && holdFor(50)),
      },
    ]),
  ),
}

const FOES: readonly FoeName[] = ["biter", "puddlewick", "eiderdowager"]
const ID = 50

const sceneOf = (
  { hero, weapon, away = 1.2, up = 0, press, health }: Blow,
  kind: FoeName,
) =>
  inRoom({
    hero,
    stage(run) {
      alone(run)
      run.hunter = null
      if (weapon) {
        run.weapon = weapon
        run.stats = statsOf(run.heir, {}, { weapon })
      }
      run.hero.safeSteps = 999
      const foe = put(run, kind, {
        away: 0,
        health: health ?? (kind === "eiderdowager" ? 900 : 60),
      })
      foe.x += up ? 20 : foe.width / 2 + away * CELL
      foe.stunSteps = 999
      put(run, "candleback", { away: 30, health: 90 })
    },
    press: press ?? PLAIN.press,
    after(_, run) {
      const foe = run.rooms[run.at].foes.find(({ id }) => id === ID)
      if (!foe || !up) return
      const y = run.hero.y - up * CELL
      Object.assign(foe, { y, wasY: y, vy: 0, x: run.hero.x + 20 })
    },
  })

const WIDE = 300
const HIGH = 260
const canvas = document.createElement("canvas")
Object.assign(canvas, { width: WIDE, height: HIGH })
const context = canvas.getContext("2d")
/** After so many steps without a hit, there is none. */
const PATIENCE = 220
const RESTS = 200

/** What is seen of it at the hit, and after each of so many steps. */
const shoot = async (
  name: string,
  kind: FoeName,
  after: readonly number[],
): Promise<string[]> => {
  const { hit: wanted = 1, ...blow } = blows[name]
  const now = await film(sceneOf(blow, kind), false)
  now.holdStill()
  const { screen } = now.game
  if (screen.name !== "run" || !context) return []
  const { run } = screen
  let hits = 0
  let at = { x: 0, y: 0 }
  for (let i = 0; i < PATIENCE && hits < wanted; i += 1) {
    now.goOn(1)
    if (i % 20 === 0) now.draw()
    const met = run.events.find(
      (event) =>
        (event.type === "foeHit" && event.foe === ID) ||
        (event.type === "knack" && event.what === "sting"),
    )
    if (!met) continue
    hits += 1
    const foe = run.rooms[run.at].foes.find(({ id }) => id === ID)
    at = foe ? { x: foe.x, y: foe.y - foe.height / 2 } : met
  }
  const [layer] = now.app.stage.getChildrenByLabel("foes", true)
  const pictures: string[] = []
  let gone = 0
  for (const steps of after) {
    if (steps > gone) now.goOn(steps - gone)
    gone = steps
    now.draw()
    const middle = layer.toGlobal({ x: at.x - 20, y: at.y - 30 })
    const size = now.app.canvas.width / now.app.screen.width
    context.drawImage(
      now.app.canvas,
      middle.x * size - WIDE / 2,
      middle.y * size - HIGH / 2,
      WIDE,
      HIGH,
      0,
      0,
      WIDE,
      HIGH,
    )
    pictures.push(hits < wanted ? "" : canvas.toDataURL("image/png"))
  }
  // All of it is over before the next one, as numbers would be added up.
  now.goOn(RESTS)
  return pictures
}

let clip: Awaited<ReturnType<typeof film>> | null = null
Object.assign(globalThis, {
  play: async (name: string, kind: FoeName) => {
    clip?.goOn(RESTS)
    clip = await film(sceneOf(blows[name], kind), false)
  },
  next: (count: number) => clip?.next(count),
  names: Object.keys(blows),
  foes: FOES,
  begin: shoot,
})
