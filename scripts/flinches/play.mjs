/*
 * Strikes every monster of the copy of the code that lies in the first folder, and writes
 * into a file where all of its parts are in each step. Started by `flinches.mjs`, with that
 * copy's own `load.ts`.
 */
import { writeFileSync } from "node:fs"
import { pathToFileURL } from "node:url"

const [, , root, out, share, shares, only] = process.argv
const load = (path) => import(pathToFileURL(`${root}/${path}`).href)
// The rules come first: some of their files need each other.
const { play, runIn } = await load("test/sim/play.ts")
const { provoke } = await load("test/sim/foes/provoked.ts")
const { crown } = await load("src/sim/champions/crown.ts")
const { foes } = await load("src/sim/foes/index.ts")
const { hurtFoe } = await load("src/sim/hurt.ts")
const { createFoe, kindOf } = await load("src/sim/stepFoes.ts")
const { championGlasses } = await load("src/draw/champions/index.ts")
const { createFoeFigure } = await load("src/draw/foes/figure.ts")
const { foeGlasses } = await load("src/draw/foes/index.ts")
const { createHollowFigure } = await load("src/draw/hollow.ts")

/** The same chances each time. */
let chance = 1
Math.random = () => {
  chance = (chance * 16807 + 11) % 2147483647
  return chance / 2147483647
}

const HALL = `
################################
${"................................\n".repeat(14)}.........@......................
################################
################################
`
const FLOOR = 16 * 60
const STEPS = 900
/** A tickle, a light blow and a hard one, and two that come one right after the other. */
const BLOWS = [
  { at: 12, part: 0.02, direction: 1, isSmall: true },
  { at: 50, part: 0.09, direction: -1, isSmall: true },
  { at: 112, part: 0.3, direction: 1 },
  { at: 180, part: 0.12, direction: -1 },
  { at: 184, part: 0.12, direction: -1 },
  { at: 200, part: 0.15, direction: 1 },
]
const LOOKED_AT = 262
const FROZEN = 4
const FALLS_FOR = 12

const numbers = []
/** Folds all that is seen of it now into a few numbers. */
const look = (figure, isWhole = true) => {
  const sums = new Float64Array(12)
  let nth = 0
  const add = (one) => {
    nth += 1
    const weight = 0.5 + ((nth * 0.618034) % 1)
    if (!one.visible) {
      sums[7] += weight
      return
    }
    const { position, scale, rotation, alpha, tint, children } = one
    const seen = [position.x, position.y, scale.x, scale.y]
    seen.push(rotation, alpha, tint / 0xffffff)
    seen.forEach((value, i) => (sums[i] += value * weight))
    for (const child of children) if (child.context === undefined) add(child)
  }
  add(figure.view)
  if (isWhole) {
    const { left, right, top, bottom } = figure.edges(false)
    sums.set([left, right, top, bottom], 8)
  }
  numbers.push(...sums)
}

const figureOf = (kind, glass) =>
  kind === "nobody" ? createHollowFigure(1) : createFoeFigure(glass, 1)
const foeAt = (kind, isChampion) => {
  const y = kind === "moonbob" || kindOf(kind).flies ? 700 : FLOOR
  const plain = createFoe(kind, 1, 900, y)
  return isChampion ? crown(plain) : plain
}

/** It is held in one mood, and struck. */
const hold = ({ kind, glass, isChampion }, mood, attack) => {
  const foe = foeAt(kind, isChampion)
  const { health } = kindOf(kind)
  const isAsleep = mood === "asleep"
  Object.assign(foe, { mood: isAsleep ? "idle" : mood, attack, isAsleep })
  foe.health = health * 9
  const figure = figureOf(kind, glass)
  const hero = { x: 560, y: FLOOR, height: 60 }
  for (let step = 0; step < LOOKED_AT; step += 1) {
    const blow = BLOWS.find(({ at }) => at === step)
    if (blow) {
      foe.health -= health * blow.part
      foe.vx = blow.direction * 6
      figure.hit(blow.direction, !!blow.isSmall)
    }
    for (let i = 0; blow && i < FROZEN; i += 1) {
      figure.step(foe, true, hero)
      figure.draw(foe, 1)
      look(figure)
    }
    foe.moodSteps += 1
    figure.step(foe, false, hero)
    figure.draw(foe, 1)
    look(figure)
  }
  return figure
}

/** It fights a hero who stands there, and strikes it now and then. */
const fight = ({ kind, isChampion, glass }) => {
  const run = runIn(HALL)
  run.random = 3591614130
  const foe = foeAt(kind, isChampion)
  run.rooms[run.at].foes = [foe]
  const figure = figureOf(kind, glass)
  const { health } = foe
  for (let i = 0; i < STEPS; i += 1) {
    const { hero } = run
    Object.assign(hero, { x: 560, y: FLOOR, vx: 0, vy: 0, safeSteps: 99 })
    play(run, provoke(foe, i), 1)
    if (i % 71 === 70) {
      const nth = (i - 70) / 71
      if (foe.health < health * 0.5) foe.health = health
      const part = [0.04, 0.3, 0.1][nth % 3]
      const isLight = nth % 4 === 3
      const direction = nth % 5 === 1 ? -1 : 1
      hurtFoe(run, foe, kindOf(kind).health * part, direction, { isLight })
      const hit = run.events.find(({ type }) => type === "foeHit")
      if (hit?.isBorne) figure.bear(true)
      else if (hit?.isDull) figure.fend(direction, true)
      else if (hit) figure.hit(direction, isLight)
    }
    figure.step(foe, run.freeze > 0, hero)
    // Now and then it has just hit the hero, or lies open, or both.
    figure.edge(0.6, 0.4)
    figure.blame(i % 90 < 30)
    figure.open(i % 130 < 40 ? 0.7 : 0)
    figure.draw(foe, 1)
    look(figure)
  }
  return { run, figure }
}

const fall = (figure, kind) => {
  const run = runIn(HALL)
  figure.shatter({ direction: 1, kind, height: kindOf(kind).height })
  for (let i = 0; i < FALLS_FOR; i += 1) {
    look(figure, false)
    figure.scatter(run.rooms[run.at].grid)
  }
}

const told = []
const write = (name, act) => {
  const from = numbers.length
  let broke
  chance = 1
  try {
    act()
  } catch (error) {
    broke = String(error)
  }
  told.push({ name, from, to: numbers.length, broke })
}

const all = [
  ...Object.keys(foes).map((kind) => ({
    name: kind,
    kind,
    glass: foeGlasses[kind],
    isChampion: false,
  })),
  ...Object.entries(championGlasses).map(([kind, glass]) => ({
    name: `${kind} with a crown`,
    kind,
    glass,
    isChampion: true,
  })),
].filter(
  ({ name }, i) => i % shares === Number(share) && (!only || name === only),
)
for (const one of all) {
  const { name, kind, glass } = one
  for (const key of Object.keys(glass.poses)) {
    const [mood, ...attack] = key.split(" ")
    write(`${name}: ${key}`, () => {
      const figure = hold(one, mood, attack.join(" "))
      fall(figure, kind)
    })
  }
  write(`${name} in a fight`, () => fall(fight(one).figure, kind))
}
writeFileSync(`${out}.json`, JSON.stringify(told))
writeFileSync(`${out}.bin`, new Float32Array(numbers))
