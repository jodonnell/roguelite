import { Container, Graphics } from "pixi.js"
import type { Comfort } from "@/src/session/comfort"
import { CELL } from "@/src/sim/grid"
import { type Heir, statsOf } from "@/src/sim/heirs"
import { createHero } from "@/src/sim/hero"
import { createKnack } from "@/src/sim/knack"
import { createRoom } from "@/src/sim/room"
import { readPicture } from "@/src/sim/rooms/template"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import type { HeroName } from "@/src/sim/heroes"
import { type Levels, type UpgradeName, upgrades } from "@/src/sim/upgrades"
import type { Upgrade } from "@/src/sim/upgrades/upgrade"
import { heroOf } from "@/src/sim/upgrades/tree"
import { createConjuredView } from "@/src/draw/conjured"
import { createEffects } from "@/src/draw/effects"
import { createFlashes } from "@/src/draw/flashes"
import { createFoesView } from "@/src/draw/foes"
import { cutGlass } from "@/src/draw/furniture/cutGlass"
import { fan } from "@/src/draw/glass/cuts"
import { createPart } from "@/src/draw/glass/part"
import type { Glass } from "@/src/draw/glass/paintPart"
import { arch } from "@/src/draw/glass/shapes"
import { createHeroView } from "@/src/draw/hero"
import { floorsOf, inputsOf } from "@/src/draw/lessons/ghost"
import { createLecternsView } from "@/src/draw/lecterns"
import { INK } from "@/src/draw/look"
import { createShotsView } from "@/src/draw/shots"
import { createThingsView } from "@/src/draw/things"
import { createTricksView } from "../tricks"
import { createWornView } from "../worn"
import type { Demo } from "./demo"
import { createGauge } from "./gauge"
import { arrivalOf, plays, strengthOf } from "./plays"

/*
 * A small window in which a hero shows an upgrade: a run of its own in a room of its
 * own, by the rules of the game, and drawn as the game is.
 */

/** It fills the top of the panel, and so it is an arch as well. */
const SHOWS = { width: 408, height: 250 } as const
const window = [...arch(0, SHOWS.height / 2, SHOWS.width, SHOWS.height)]
const COLUMNS = 11
const ROWS = 9
const SMALL = SHOWS.width / (COLUMNS * CELL)
/** How much of the ground is seen. */
const GROUND = 22
const FADE_STEPS = 10
const LIGHT_STEPS = 26
/** Where the health is, under the top of the arch. */
const GAUGE_Y = -72
/** An enemy of a demo falls to a few blows, if nothing else is said. */
const HEALTH = 34

const wall = cutGlass((cut) =>
  cut(window, {
    colors: ["#27357e", "#2c3f8c", "#223074", "#314897"],
    light: 0.5,
    cut: fan(0, SHOWS.height * 0.2, 13, [96, 190]),
    lead: 4,
    inner: 2.2,
  }),
)

/** Whoever looks at the page: who goes next, and what its family has. */
type Home = Readonly<{ heir: Heir; levels: Levels }>

const demoOf = (name: UpgradeName, { heir }: Home): Demo | undefined => {
  const { hatches, branch }: Upgrade = upgrades[name]
  if (hatches) return arrivalOf(branch as HeroName)
  return strengthOf(name, heir.hero) ?? plays[name]
}

const PLAIN: readonly Upgrade["shows"][] = ["damage", "health", "harm"]
/** What changes the numbers of a hero. All else would do something of its own in a demo. */
const plainIn = (levels: Levels): Levels =>
  Object.fromEntries(
    Object.entries(levels).filter(([name]) =>
      PLAIN.includes((upgrades[name as UpgradeName] as Upgrade).shows),
    ),
  )

/** The room is wider than the window, whose edges nobody walks into. */
const pictureOf = ({ floor }: Demo) => {
  const wide = COLUMNS + 6
  const empty = `#${".".repeat(wide)}#`
  return [
    "#".repeat(wide + 2),
    ...Array.from({ length: ROWS }, () => empty),
    `#...${floor}...#`,
    "#".repeat(wide + 2),
  ].join("\n")
}

/** Its enemies only stand there, also after a blow. */
const keepStill = (run: Run) => {
  for (const foe of run.rooms[run.at].foes) {
    foe.mood = "rest"
    foe.moodSteps = -100_000
  }
}

const beginOf = (
  name: UpgradeName,
  level: number,
  demo: Demo,
  home: Home,
): Run => {
  const isPlain = (upgrades[name] as Upgrade).shows !== undefined
  const usual = isPlain ? home.heir.hero : "bellguard"
  const heir: Heir = {
    name: "Wren",
    hero: heroOf(name) ?? demo.hero ?? usual,
    quirk: "storyteller",
  }
  const levels = { ...(isPlain && plainIn(home.levels)), [name]: level }
  const stats = statsOf(heir, levels)
  const run = startRun({ random: 1, heir, levels, stats, color: 1, gone: 0 })
  const plan = readPicture(pictureOf(demo))
  const room = createRoom(plan, [], 1, {})
  run.rooms[run.at] = room
  const start = plan.marks.find(({ mark }) => mark === "@")
  if (!start) throw new Error(`Nobody shows ${name}`)
  run.hero = createHero(start.x, start.y, stats, createKnack(heir.hero, stats))
  run.hero.isGrounded = true
  run.hero.facing = 1
  for (const foe of room.foes) {
    foe.health = demo.health ?? HEALTH
    keepStill(run)
    foe.facing = foe.x > start.x === !!demo.isBehind ? 1 : -1
  }
  run.events = []
  return run
}

/** The hero that shows whichever upgrade is chosen, if it has something to show. */
export const createDemoStage = (
  comfort: Pick<Comfort, "shake" | "flashes" | "numbers" | "words">,
) => {
  const flashes = createFlashes(comfort)
  const effects = createEffects(comfort, flashes, () => null)
  const hero = createHeroView(effects.sparks)
  const foes = createFoesView(flashes)
  const shots = createShotsView()
  const things = createThingsView()
  const lecterns = createLecternsView(null)
  const conjured = createConjuredView()
  const worn = createWornView()
  const tricks = createTricksView()
  const ground = new Container()
  /** A demo is shown over and over, and each picture is kept. */
  const floors = new Map<string, Glass>()
  const world = new Container({
    scale: SMALL,
    children: [
      ground,
      lecterns.view,
      tricks.far,
      things.view,
      hero.far,
      effects.behind,
      foes.view,
      conjured.view,
      shots.view,
      shots.hot,
      tricks.behind,
      worn.behind,
      hero.view,
      worn.before,
      tricks.before,
      effects.front,
    ],
  })
  // The corner of what is seen: three cells and the wall are beyond its edge.
  const corner = { x: 4 * CELL, y: 0, scale: SMALL }
  corner.y = (ROWS + 2) * CELL - (SHOWS.height - GROUND) / SMALL
  world.position.set(
    -SHOWS.width / 2 - corner.x * SMALL,
    -SHOWS.height / 2 - corner.y * SMALL,
  )
  const hole = new Graphics().poly(window).fill("#ffffff")
  const scene = new Container({ children: [world, hole], mask: hole })
  const edge = new Graphics()
    .poly(window)
    .stroke({ color: INK, width: 9, join: "round" })
  const gauge = createGauge()
  gauge.view.position.set(-125, GAUGE_Y)
  /** The light goes on as somebody begins to show what was just bought. */
  const light = new Graphics().poly(window).fill("#ffc860")
  light.blendMode = "add"
  const view = new Container({
    children: [createPart(wall).view, scene, light, gauge.view, edge],
  })
  view.visible = false

  type Shown = Readonly<{
    name: UpgradeName
    level: number
    demo: Demo
    inputs: ReturnType<typeof inputsOf>
    home: Home
    /** It was bought just now, and is shown off for the first time. */
    isNew: boolean
  }>
  let now: (Shown & { run: Run; at: number }) | null = null

  const begin = (shown: Shown) => {
    const { name, level, demo, home } = shown
    const run = beginOf(name, level, demo, home)
    now = { ...shown, run, at: 0 }
    effects.clear()
    for (const child of ground.removeChildren()) {
      child.destroy({ children: true })
    }
    const floor = floors.get(demo.floor) ?? floorsOf(run.rooms[run.at])
    floors.set(demo.floor, floor)
    ground.addChild(createPart(floor).view)
    hero.step(run)
    foes.step(run)
    gauge.begin(run)
  }

  return {
    view,
    /** Whether what was bought is still shown off. */
    isShowingOff: () => now?.isNew ?? false,
    /** Shows this one at this level, and tells whether there is anything to show. */
    show(
      name: UpgradeName | null,
      level: number,
      home: Home,
      isNew = false,
    ): boolean {
      const demo = name && demoOf(name, home)
      view.visible = !!demo
      if (!name || !demo) {
        now = null
        return false
      }
      const isSame =
        now?.name === name && now.level === level && now.home.heir === home.heir
      if (isSame && !isNew) return true
      const { heir, levels } = home
      const kept = { heir, levels: { ...levels } }
      const inputs = inputsOf(demo.beats)
      begin({ name, level, demo, inputs, home: kept, isNew })
      return true
    },
    draw(steps: number) {
      if (!now) return
      for (let i = 0; i < steps; i += 1) {
        const { demo, inputs } = now
        now.at += 1
        if (now.at >= inputs.length) {
          const turn = demo.next ?? demoOf(now.name, now.home) ?? demo
          const inputs = inputsOf(turn.beats)
          begin({ ...now, demo: turn, inputs, isNew: false })
        }
        const { run, at } = now
        stepRun(run, now.inputs[at])
        now.demo.happens?.[at]?.(run)
        keepStill(run)
        flashes.step()
        foes.step(run)
        hero.step(run)
        effects.step(run, corner)
      }
      const { run, at, inputs, name, isNew } = now
      gauge.draw(run, name, at)
      const shine = isNew ? Math.max(0, 1 - at / LIGHT_STEPS) : 0
      light.alpha = 0.7 * shine ** 2 * comfort.flashes
      light.visible = shine > 0
      lecterns.draw(run, 1)
      things.draw(run, 1)
      foes.draw(run, 1)
      conjured.draw(run, 1)
      shots.draw(run, 1)
      hero.draw(run, 1)
      worn.draw(run, 1, hero.spots())
      tricks.draw(run, 1, hero.spots())
      effects.draw(1)
      scene.alpha = Math.min(
        1,
        at / FADE_STEPS,
        (inputs.length - at) / FADE_STEPS,
      )
    },
  }
}
