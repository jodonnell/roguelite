import { Container, type PointData } from "pixi.js"
import type { Comfort } from "@/src/session/comfort"
import type { Box } from "@/src/sim/body"
import { champions } from "@/src/sim/champions"
import { healthOfChampion } from "@/src/sim/champions/crown"
import type { GameEvent } from "@/src/sim/events"
import type { FindName } from "@/src/sim/finds"
import { CELL, type Grid } from "@/src/sim/grid"
import type { Foe } from "@/src/sim/foes/foe"
import { isPlunging } from "@/src/sim/hero"
import type { Prop, PropName } from "@/src/sim/props"
import type { Run } from "@/src/sim/state"
import { isWon } from "@/src/sim/room"
import { championGlasses } from "./champions"
import { glassOf } from "./champions/glassOf"
import { kindOf } from "@/src/sim/stepFoes"
import type { Flashes } from "./flashes"
import { CALM_STEPS } from "@/src/sim/tricks"
import { findLooks } from "./finds/index"
import { foeGlasses } from "./foes/index"
import { createPart } from "./glass/part"
import { heroLooks } from "./heroes"
import { openDoors, shutDoor } from "./sparks/doors"
import { createNumbers } from "./sparks/numbers"
import { mustBeSeen } from "./sparks/place"
import { createSparks } from "./sparks/sparks"
import { createWrecks } from "./sparks/wrecks"
import { FONT } from "./stage"
import { propGlass } from "./things/props"
import { weaponLooks } from "./weapons"

/*
 * What is only there to be felt: splinters, light, numbers and the shaking of the
 * screen. It goes by the game's steps, but nothing in the game depends on it.
 *
 * What happens all the time is small. Only what is rare may be large, and then it
 * is behind the hero and the foes, so that nobody loses sight of them.
 */

type Effects = Readonly<{
  /** What goes behind the foes and the hero, and what goes before them. */
  behind: Container
  front: Container
  /** `seen` is the corner of the part of the room that is seen. */
  step: (run: Run, seen: PointData) => void
  draw: (alpha: number) => void
  /** How far the picture is shaken now. */
  shake: () => { x: number; y: number }
}>

/** A small picture of the find that did something. */
type Pop = { picture: Container; age: number; steps: number }
const POP_SIZE = 0.42
const POP_OVER = 78
const POP_RISES = 34

/** Rings wider than this are followed by others. */
const WIDE_RING = 500

type Finale = Readonly<{
  at: PointData
  colors: readonly string[]
  steps: number
}>

const SHAKE_FADE = 0.86
const MOST_SHAKE = 34

/** The finale goes on bursting for so long after the last blow. */
const FINALE_STEPS = 54
/** Coins fly to where the gold is counted. */
const PURSE = { x: 50, y: 102 }
/** A door shuts when the hero can be seen again. */
const SHUT_AFTER = 22
/** A room that is won shows its doors after the last blow was seen. */
const DOORS_AFTER = 40
const GLINT_EVERY = 50

const WHITE = "#ffffff"
const GOLD = ["#ffd45a", "#fff2b8", "#ffb93a"]
const PAPER = ["#fff8e4", "#ffe2a0", WHITE]
const SHELL = ["#fff6e0", "#ffe9c0", "#c8e0ff"]
const AIR = [WHITE, "#a9d8ff"]
const MINT = ["#aef8ea", "#5ad8d0", "#ffe08a"]
const LILAC = ["#c9a2ff", "#efe0ff", "#a47cf0"]
const PRESENT = ["#c89aff", "#ffd95e", "#fff0b0"]
const RAIN = ["#8ad8ff", "#d8f4ff", "#5ab8f0"]
const HURT = ["#ff5a3c", "#ff9a7a", "#c8344a"]
const SOUP = ["#ff8a2a", "#ffc27a", "#9be04a"]
const CAKE = ["#ffd9a0", "#e8a860", "#fff0c4"]
const STONE = ["#8f86c4", "#6a62a0", "#c99a35"]
const PROP_COLORS: Readonly<Record<PropName, readonly string[]>> = {
  jar: ["#ff9a2e", "#ffb84a", "#a55c3a"],
  chest: ["#c9743a", "#ffd45a", "#8a4a2c"],
  hoard: ["#a45cf0", "#ffd45a", "#6a3ac0"],
}

const INK_COLORS = ["#7a3ff0", "#9a6aff", "#5a2ac8"]
const DOWN = ["#fff6dc", "#fff0e6", WHITE]

const SHOT_COLORS = {
  ball: INK_COLORS,
  bell: GOLD,
  blot: INK_COLORS,
  charm: ["#bfe8ff", "#ffffff", "#ffe08a"],
  chip: ["#ffcf4a", "#e39a35"],
  down: DOWN,
  drop: ["#ff9ab0", "#f0708f", "#ffc85a"],
  ember: ["#ffa92e", "#fff2b0", "#ff8a2e"],
  firefly: ["#d9ff7a", "#f4ffd0"],
  flame: ["#ffd45a", "#8ff0d0", "#fff2b8"],
  groan: ["#5ad8d0", "#2fa8a8", "#aef8ea"],
  gust: ["#fff8e4", "#d8f0ff", "#ffe2a0"],
  honk: GOLD,
  knell: GOLD,
  note: GOLD,
  pillow: DOWN,
  puddle: ["#ff9ab0", "#ff7a2e", "#ffd45a"],
  puff: ["#d8b8e0", "#a88ab8", "#f0dcf4"],
  quaver: ["#d8ecf6", "#7a9cf0", "#ffe08a"],
  squeal: ["#f4c8ff", "#c88af0", "#ffffff"],
  quill: ["#ffeec4", "#7ac8ff"],
  star: ["#fff3b0", "#8fa2ff", "#ffffff"],
  soup: SOUP,
  wave: GOLD,
}

const QUARREL = ["#ffcf4a", "#b45cc0", "#b9d8ec"]

const chance = (from: number, to: number) => from + Math.random() * (to - from)
const middleOf = ({ x, y, height }: Run["hero"]) => ({ x, y: y - height / 2 })
/** The light of what the hero holds now. */
const bladeLightOf = ({ heir, weapon }: Run) =>
  (weapon ? weaponLooks[weapon] : heroLooks[heir.hero]).bladeLight
/** Which way something is thrown that goes to a side, and a little up. */
const wayTo = (direction: number) => (direction > 0 ? -0.22 : Math.PI + 0.22)

export const createEffects = (
  comfort: Pick<Comfort, "shake" | "flashes" | "numbers" | "words">,
  flashes: Flashes,
): Effects => {
  const sparks = createSparks(FONT, {
    small: () => comfort.flashes,
    large: flashes.ask,
  })
  const { burst, crack, ring, glow, beams, dust, glint } = sparks
  const wrecks = createWrecks()
  // They fall behind the hero, who has to be seen.
  sparks.behind.addChild(wrecks.view)
  const numbers = createNumbers(FONT, () => comfort.words)
  let corner: PointData = { x: 0, y: 0 }
  const { say } = numbers
  /** The pictures of finds that have just done something. */
  const popping = new Container()
  let pops: Pop[] = []
  sparks.front.addChild(popping, numbers.view)
  let shaking = 0
  let isStill = false
  /** Where the boss fell, and for how many steps it goes on. */
  let finale: Finale | null = null
  /** What is to be seen only after some steps. */
  let later: { steps: number; show: () => void }[] = []

  const shakeBy = (much: number) => {
    shaking = Math.min(MOST_SHAKE, Math.max(shaking, much))
  }
  const after = (steps: number, show: () => void) => later.push({ steps, show })
  /** What there was in the last step: whoever fell is missing in this one. */
  let foesBefore: readonly Foe[] = []
  let propsBefore: readonly Prop[] = []

  const showHit = (
    {
      x,
      y,
      foe: id,
      damage,
      direction,
    }: Extract<GameEvent, { type: "foeHit" }>,
    run: Run,
  ) => {
    const { foes } = run.rooms[run.at]
    const left = foes.find((foe) => foe.id === id)
    const foe = left ?? foesBefore.find((other) => other.id === id)
    if (!foe) return
    const { width, height } = foe
    const health = foe.reign
      ? healthOfChampion(foe.kind)
      : kindOf(foe.kind).health
    const { splinters } = glassOf(foe)
    const blow = {
      key: `foe ${id}`,
      damage,
      health,
      hasFelled: !left,
      from: { x: x - (direction * width) / 4, y },
      direction,
      to: { x: x + direction * (width / 2 + 14), y: y - height / 2 - 30 },
      colors: splinters,
      busy: mustBeSeen(run),
    }
    if (comfort.numbers) numbers.hit(blow)
    // Many small hits, one after the other, must not hide what is hit.
    if (run.stats.repeats) {
      const peck = { x: x - (direction * width) / 3, y }
      burst(peck, {
        count: 3,
        colors: splinters,
        vx: direction * 9,
        vy: -4,
        speed: 5,
        size: 18,
        inFront: 1,
      })
      glint(peck, 0.6)
      shakeBy(2)
      return
    }
    shakeBy(8)
    // One blow that hits many is one blow: each of them gets a part of it.
    const many = run.events.filter(({ type }) => type === "foeHit").length
    const share = Math.min(1, damage / health)
    const much = (0.95 + share * 0.75) / Math.sqrt(many)
    const { hero } = run
    // It lands on the side where the hero is, as a slam also hits behind him.
    const at = { x: x - Math.sign(x - hero.x) * width * 0.34, y }
    const bladeLight = bladeLightOf(run)
    glow({ x, y }, 170 * much, bladeLight[1], 12)
    glow(at, 100 * much, WHITE, 5)
    crack(at, {
      way: wayTo(direction),
      reach: 92 * much,
      colors: [bladeLight[1], WHITE],
      count: many > 2 ? 7 : 9,
    })
    burst(at, {
      count: Math.round(3 + 7 * much),
      colors: splinters,
      vx: direction * 11,
      vy: -5,
      speed: 7,
      size: 20 + 12 * share,
      inFront: 3,
      headStart: 2,
    })
    glint(at, 1.1 + share)
  }

  /** The small harm that finds do. It goes to the number of the blows, if there is one. */
  const showNip = (
    { x, y, foe: id, damage }: Extract<GameEvent, { type: "nip" }>,
    run: Run,
  ) => {
    const { foes } = run.rooms[run.at]
    const left = foes.find((foe) => foe.id === id)
    const foe = left ?? foesBefore.find((other) => other.id === id)
    if (!foe) return
    const side = id % 2 ? 1 : -1
    const { width, height } = foe
    const { health } = kindOf(foe.kind)
    numbers.hit({
      key: `foe ${id}`,
      isQuiet: true,
      damage,
      health: foe.reign ? healthOfChampion(foe.kind) : health,
      hasFelled: false,
      from: { x, y },
      direction: side,
      to: { x: x + side * (width / 2 + 14), y: y - height / 2 - 24 },
      colors: glassOf(foe).splinters,
      busy: mustBeSeen(run),
    })
  }

  /** For as long as the next swing is a harder one, slivers of light rise around her. */
  const showCalm = ({ step, hero }: Run) => {
    if (hero.calmSteps <= CALM_STEPS || step % 5 > 0) return
    const aside = Math.sin(step * 2.4) * 62
    const from = { x: hero.x + aside, y: hero.y - 24 - (step % 5) * 12 }
    burst(from, {
      count: 1,
      colors: AIR,
      vy: -3,
      speed: 0.4,
      size: 30,
      gravity: 0,
      life: 34,
      inFront: 1,
    })
  }

  const showFall = (
    { x, y, kind, direction }: Extract<GameEvent, { type: "foeFell" }>,
    run: Run,
  ) => {
    const colors = foeGlasses[kind].splinters
    const at = { x, y }
    if (kindOf(kind).isBoss) {
      ring(at, 420, [...colors, WHITE], 30)
      glow(at, 620, colors[0], 34)
      beams(at, 760, GOLD, 60)
      burst(at, {
        count: 54,
        // The other one of a pair may still be fighting.
        inFront: 8,
        colors,
        vx: direction * 7,
        vy: -8,
        speed: 24,
        size: 52,
        spread: 110,
        life: 60,
        headStart: 2,
      })
      finale = { at, colors, steps: FINALE_STEPS }
      shakeBy(MOST_SHAKE)
      return
    }
    const isLast = isWon(run.rooms[run.at])
    const { width, height } = kindOf(kind)
    const large = Math.min(1.5, 0.6 + (width + height) / 300)
    crack(at, {
      way: wayTo(direction),
      reach: 150 * large,
      colors: [WHITE, ...colors],
      count: 11,
      life: 15,
      // Those who still fight are seen before it.
      isBehind: !isLast,
    })
    glow(at, 210 * large, colors[0], 18)
    burst(at, {
      count: 14,
      inFront: isLast ? 14 : 4,
      colors,
      vx: direction * 9,
      vy: -8,
      speed: 11,
      size: 34 * large,
      spread: height / 4,
      life: 38,
      headStart: 2,
    })
    shakeBy(15)
    if (!isLast) {
      ring(at, 130 * large, colors)
      return
    }
    // The last blow of a room: all of it is about to light up from here.
    ring(at, 170, [...colors, WHITE], 20)
    ring(at, 330, GOLD, 30)
    beams(at, 430, GOLD, 38)
    burst(at, { count: 10, colors: GOLD, vy: -9, speed: 12, headStart: 2 })
    after(DOORS_AFTER, () => {
      for (const { left, right, top, bottom } of openDoors(run)) {
        const door = { x: (left + right) / 2, y: (top + bottom) / 2 }
        glow(door, 190, GOLD[0], 40)
        for (let i = 0; i < 4; i += 1) {
          after(i * 5, () =>
            glint({ x: chance(left, right), y: chance(top, bottom) }, 1.2),
          )
        }
      }
    })
  }

  /** The jar or chest that stood there in the last step breaks into its panes. */
  const wreck = (kind: PropName, x: number, run: Run) => {
    const { props } = run.rooms[run.at]
    const prop = propsBefore.find(
      (one) => one.kind === kind && one.x === x && !props.includes(one),
    )
    if (!prop) return
    const looks = propGlass[kind]
    wrecks.shatter(looks[prop.id % looks.length], prop, run.hero.facing)
    dust(prop, { count: kind === "jar" ? 5 : 9, speed: 5 })
  }

  const shut = ({ left, right, top, bottom }: Box, grid: Grid) => {
    const isTall = bottom - top > right - left
    const isLeft = left < (grid[0].length * CELL) / 2
    const inwards = isLeft ? 1 : -1
    // All of it comes from the edge that the hero sees.
    const edge = isLeft ? right : left
    const long = isTall ? bottom - top : right - left
    for (let at = CELL / 4; at < long; at += CELL / 2) {
      const from = isTall
        ? { x: edge, y: top + at }
        : { x: left + at, y: top < (grid.length * CELL) / 2 ? bottom : top }
      burst(from, {
        count: 3,
        colors: STONE,
        vx: isTall ? inwards * 8 : 0,
        vy: -3,
        speed: 5,
        size: 36,
        life: 40,
      })
    }
    const foot = isTall
      ? { x: edge, y: bottom }
      : { x: (left + right) / 2, y: top }
    dust(foot, { count: 16, vx: isTall ? inwards * 3 : 0, speed: 9, size: 34 })
    glint({ x: foot.x, y: (top + bottom) / 2 }, 2, GOLD[1])
  }

  const pop = ({ x, y }: PointData, name: FindName) => {
    const { emblem, pops: steps } = findLooks[name]
    if (!steps) return
    const picture = createPart(emblem).view
    // Over whoever it happens to, so that nobody is hidden by it.
    picture.position.set(x, y - POP_OVER)
    picture.scale.set(0)
    popping.addChild(picture)
    pops.push({ picture, age: 0, steps })
  }

  const show = (event: GameEvent, run: Run) => {
    const { x, y } = event
    const { hero } = run
    const bladeLight = bladeLightOf(run)
    const { ownColors } = heroLooks[run.heir.hero]
    switch (event.type) {
      case "jump":
        dust(event, { count: 4, speed: 3, size: 20 })
        break
      case "land":
        dust(event, { count: 6, speed: 5, size: 22 })
        break
      case "airJump":
        burst(event, {
          count: 5,
          colors: AIR,
          vy: 5,
          speed: 4,
          size: 18,
          life: 18,
        })
        dust(event, { count: 6, speed: 5, vy: 1 })
        break
      case "dash":
        dust(event, { count: 7, vx: -event.direction * 4, speed: 6 })
        break
      case "bounce":
        crack(event, {
          way: -Math.PI / 2,
          reach: 74,
          colors: [WHITE, ...bladeLight],
          count: 7,
        })
        glow(event, 110, bladeLight[1], 10)
        burst(event, { count: 5, colors: bladeLight, vy: -7, size: 36 })
        shakeBy(7)
        break
      case "slam": {
        dust(event, { count: 10, speed: 10, size: 31 })
        shakeBy(11)
        const { slamReach } = run.stats
        burst(event, {
          count: slamReach > 0 ? 10 : 5,
          colors: bladeLight,
          vy: -7,
          speed: 6,
          size: 22,
        })
        // The ground breaks open just as far as it hurts those who stand on it.
        for (let far = 40; far < slamReach; far += 40) {
          for (const side of [-1, 1]) {
            after(Math.floor(far / 45), () => {
              const from = { x: x + side * far, y: y - 4 }
              crack(from, {
                way: -Math.PI / 2 + side * 0.4,
                reach: 58,
                colors: bladeLight,
                count: 3,
              })
              dust(from, { count: 2, vx: side * 2, vy: -2 })
            })
          }
        }
        break
      }
      case "clang": {
        crack(event, {
          way: -Math.PI / 2 - event.direction * 0.5,
          reach: 56,
          colors: GOLD,
          count: 6,
          life: 9,
          isBehind: true,
        })
        burst(event, {
          count: 6,
          colors: GOLD,
          vx: -event.direction * 13,
          vy: -4,
          speed: 5,
          size: 18,
          headStart: 2,
          inFront: 1,
        })
        glint(event, 1.3)
        say(
          "clang!",
          { x, y: y - 70 },
          { color: "#ffe08a", busy: mustBeSeen(run) },
        )
        shakeBy(5)
        break
      }
      case "sentBack":
        crack(event, {
          way: wayTo(event.direction),
          reach: 100,
          colors: [WHITE, ...INK_COLORS],
          count: 9,
        })
        glow(event, 150, "#d9ff7a", 12)
        burst(event, {
          count: 10,
          colors: INK_COLORS,
          vx: event.direction * 11,
          speed: 8,
          size: 24,
          headStart: 2,
        })
        say(
          "back!",
          { x, y: y - 80 },
          { color: "#d9ff7a", busy: mustBeSeen(run) },
        )
        shakeBy(10)
        break
      case "bounced":
        burst(event, {
          count: 5,
          colors: INK_COLORS,
          vy: -5,
          speed: 5,
          size: 20,
        })
        break
      case "splash":
        ring(event, 170, INK_COLORS)
        dust(event, { count: 8, speed: 9 })
        burst(event, {
          count: 18,
          colors: INK_COLORS,
          vy: -9,
          speed: 13,
          size: 32,
          inFront: 5,
        })
        shakeBy(18)
        break
      case "gatesShut":
        shakeBy(16)
        break
      case "gatesOpened": {
        const hoard = { x, y: y - 40 }
        ring(hoard, 230, GOLD, 24)
        glow(hoard, 320, GOLD[0], 24)
        beams(hoard, 330, GOLD, 40)
        burst(hoard, {
          count: 18,
          colors: [...GOLD, WHITE],
          vy: -9,
          speed: 12,
          size: 28,
        })
        break
      }
      case "arrived":
        ring(event, 110, LILAC)
        glow(event, 170, LILAC[0])
        burst(event, { count: 8, colors: LILAC, speed: 9, size: 24 })
        break
      case "crash":
        ring(event, 210, GOLD)
        glow(event, 260, GOLD[0])
        for (const side of [-1, 1]) {
          crack(event, {
            way: wayTo(side),
            reach: 130,
            colors: [WHITE, ...GOLD],
            count: 8,
          })
        }
        burst(event, {
          count: 16,
          colors: [...GOLD, WHITE],
          vy: -7,
          speed: 15,
          size: 32,
          headStart: 2,
          inFront: 5,
        })
        say("bonk!", { x, y: y - 90 }, { color: "#ffe08a", size: 0.9 })
        shakeBy(24)
        break
      case "chime":
        ring(event, 90, GOLD)
        break
      case "crownFell": {
        const { name } = champions[event.kind] ?? {}
        const colors = championGlasses[event.kind]?.splinters ?? GOLD
        ring(event, 460, GOLD, 34)
        glow(event, 460, GOLD[0], 28)
        beams(event, 430, GOLD, 44)
        burst(event, {
          count: 28,
          colors: [...colors, ...GOLD],
          vy: -9,
          speed: 17,
          size: 38,
          life: 54,
          headStart: 2,
          inFront: 6,
        })
        if (name) {
          say(
            `${name} is no more`,
            { x, y: y - 210 },
            { color: "#ffe08a", busy: mustBeSeen(run) },
          )
        }
        shakeBy(28)
        break
      }
      case "ring":
        for (const [i, reach] of [120, 260, 420].entries()) {
          ring(event, reach, GOLD, 18 + i * 7)
        }
        glow(event, 240, "#ffd45a")
        say("ding!", { x, y: y - 80 }, { color: "#ffe08a" })
        shakeBy(4)
        break
      case "wardBroke":
        ring(event, 110, MINT)
        glow(event, 170, "#5ad8d0")
        burst(event, {
          count: 14,
          colors: MINT,
          speed: 12,
          size: 32,
          headStart: 2,
        })
        shakeBy(7)
        break
      case "foeHit":
        showHit(event, run)
        break
      case "foeFell":
        showFall(event, run)
        break
      case "heroHurt": {
        const chest = middleOf(hero)
        const side = Math.sign(hero.vx)
        ring(chest, 130, HURT, 18)
        glow(chest, 230, "#ff3a1e", 20)
        // Off him, where the blow came from. He himself has to be seen.
        const from = { x: chest.x - side * 34, y: chest.y }
        crack(from, { way: wayTo(-side), reach: 84, colors: HURT, count: 7 })
        burst(from, {
          count: 12,
          colors: [...ownColors, HURT[0]],
          vx: hero.vx * 0.8,
          vy: -6,
          speed: 10,
          size: 28,
          headStart: 2,
        })
        if (comfort.numbers) {
          numbers.lose(
            event.damage,
            // It flies the way that the hero does, and off the foe.
            { x: x + side * 90, y: y - 190 },
            mustBeSeen(run),
          )
        }
        shakeBy(20)
        break
      }
      case "propHit": {
        const { prop, isBroken } = event
        const colors = PROP_COLORS[prop]
        const way = wayTo(hero.facing)
        crack(event, { way, reach: isBroken ? 70 : 52, colors, count: 7 })
        burst(event, {
          count: isBroken ? 7 : 4,
          colors,
          vx: hero.facing * 5,
          vy: -6,
          speed: 8,
          size: 20,
        })
        if (isBroken) wreck(prop, x, run)
        shakeBy(isBroken ? 7 : 4)
        break
      }
      case "coin":
        glint(event, 0.8, GOLD[1])
        sparks.send(event, { x: corner.x + PURSE.x, y: corner.y + PURSE.y })
        break
      case "fine":
        glow(event, 120, "#ffd45a")
        burst(event, { count: 10, colors: GOLD, vy: -5, speed: 8, size: 20 })
        numbers.gold(event.value, { x, y: y - 74 })
        break
      case "cake":
        glow(middleOf(hero), 170, "#a5f08a", 26)
        burst(event, { count: 8, colors: CAKE, vy: -4, speed: 5, size: 18 })
        // It does good: small lights rise from him.
        for (let i = 0; i < 6; i += 1) {
          const from = {
            x: x + (i % 2 ? 1 : -1) * chance(34, 66),
            y: hero.y - chance(10, hero.height),
          }
          after(i * 4, () => glint(from, chance(0.6, 1.1), "#c8ffb0"))
        }
        numbers.heal(event.value, { x, y: y - 100 })
        break
      case "burst": {
        const colors = SHOT_COLORS[event.shot]
        glow(event, 80, colors[0], 10)
        burst(event, { count: 7, colors, speed: 7, size: 20, life: 22 })
        if (event.shot === "soup") {
          ring(event, 130, SOUP)
          burst(event, { count: 8, colors, vy: -6, speed: 11, size: 24 })
        }
        break
      }
      case "found":
        ring({ x, y: y - 70 }, 170, GOLD, 24)
        glow({ x, y: y - 70 }, 230, GOLD[0], 24)
        burst(
          { x, y: y - 40 },
          { count: 12, colors: [...GOLD, ...AIR], vy: -6, speed: 9, size: 24 },
        )
        break
      case "take":
        ring({ x, y: y - 70 }, 110, [...bladeLight, ...GOLD])
        dust(event, { count: 6, speed: 5 })
        glint({ x, y: y - 120 }, 1.4)
        shakeBy(5)
        break
      case "charged":
        // It glares by itself. This only says that now is the time.
        ring({ x, y: y - 70 }, 120, GOLD, 13)
        glow({ x, y: y - 70 }, 200, GOLD[0])
        shakeBy(5)
        break
      case "toll":
        ring({ x, y: y - 30 }, 270, GOLD, 22)
        glow({ x, y: y - 30 }, 170, GOLD[2])
        dust(event, { count: 14, speed: 13, size: 32 })
        shakeBy(18)
        break
      case "catch":
        glint(event, 1, GOLD[1])
        break
      case "scoop":
        ring(event, 70, SOUP, 13)
        say("soup!", { x, y: y - 110 }, { color: SOUP[1] })
        break
      case "serve":
        burst(event, {
          count: 6,
          colors: SOUP,
          vx: event.direction * 10,
          vy: -3,
          speed: 5,
          size: 20,
        })
        shakeBy(5)
        break
      case "rustle":
        burst(event, {
          count: 2 * event.length,
          colors: PAPER,
          vy: 1,
          speed: 3,
          size: 14,
          gravity: 0.12,
        })
        break
      case "tear":
        for (let cell = 0.5; cell < event.length; cell += 1) {
          const from = { x: x + (cell - event.length / 2) * CELL, y }
          burst(from, {
            count: 4,
            colors: PAPER,
            vy: 2,
            speed: 6,
            size: 34,
            gravity: 0.2,
            life: 44,
          })
        }
        shakeBy(4)
        break
      case "cast":
        ring(event, 60, SHOT_COLORS.firefly, 13)
        glow(event, 120, "#d9ff7a")
        glint(event, 1.1, "#f4ffd0")
        break
      case "stray":
        // The lid jumps.
        ring(event, 44, SHOT_COLORS.firefly, 11)
        glint(event, 0.8, "#f4ffd0")
        break
      case "moth":
        burst(event, {
          count: 14,
          colors: ["#f5ecd2", "#c9b98d"],
          speed: 6,
          size: 20,
          gravity: -0.03,
        })
        say("flutter!", { x, y: y - 100 }, { color: "#f5ecd2" })
        shakeBy(6)
        break
      case "hatch": {
        const from = middleOf(hero)
        for (const reach of [130, 260, 420]) ring(from, reach, SHELL, 26)
        glow(from, 460, "#ffe2a0", 30)
        beams(from, 380, PAPER, 34)
        burst(from, {
          count: 26,
          inFront: 6,
          colors: SHELL,
          vy: -6,
          speed: 15,
          size: 40,
          life: 50,
          headStart: 2,
        })
        numbers.heal(event.value, { x, y: y - 170 })
        say("crack!", { x, y: y - 230 }, { color: "#fff0c4", size: 0.8 })
        break
      }
      case "helm":
        for (const [i, reach] of [120, 190, 260].entries()) {
          ring(event, reach, GOLD, 16 + i * 5)
        }
        glow(event, 320, "#ffd45a")
        say(
          "dong!",
          { x, y: y - 120 },
          { color: "#ffe08a", busy: mustBeSeen(run) },
        )
        shakeBy(10)
        break
      case "calm": {
        // A glint, at the height of her eyes
        const from = { x: x + hero.facing * 20, y: y - 96 }
        ring(from, 70, AIR)
        glow(from, 150, "#a9d8ff")
        glint(from, 1.6, AIR[1])
        break
      }
      case "pocket":
        glow(event, 120, "#ffd45a")
        burst(event, { count: 8, colors: GOLD, vy: -7, speed: 7, size: 22 })
        say(
          "yoink!",
          { x, y: y - 110 },
          { color: "#ffe08a", busy: mustBeSeen(run) },
        )
        break
      case "quarrel":
        ring(event, 210, ["#ffe08a", "#e0a0ff", WHITE])
        burst(event, { count: 14, colors: QUARREL, vy: -6, speed: 9, size: 26 })
        shakeBy(9)
        break
      case "pump":
        ring(event, 150, SHOT_COLORS.groan)
        glow(event, 200, "#5ad8d0")
        shakeBy(6)
        break
      case "honk":
        ring(event, 66, GOLD)
        glow(event, 130, "#ffd45a")
        // Over her cap: her face has to be seen.
        say(
          "honk!",
          { x, y: y - 190 },
          { color: "#ffe08a", busy: mustBeSeen(run) },
        )
        shakeBy(6)
        break
      case "seam":
        ring(event, 300, DOWN, 26)
        glow(event, 420, "#fff0d0", 22)
        // It comes down slowly, all over the room.
        burst(event, {
          count: 30,
          colors: DOWN,
          vy: -3,
          speed: 15,
          size: 38,
          gravity: 0.05,
          spread: 60,
          life: 90,
          inFront: 8,
        })
        say(
          "rrrip!",
          { x, y: y - 190 },
          { color: WHITE, size: 0.8, busy: mustBeSeen(run) },
        )
        shakeBy(24)
        break
      case "hiccup":
        say("hic!", { x, y: y - 160 }, { color: WHITE })
        break
      case "thud":
        ring(event, 190, GOLD, 20)
        dust(event, { count: 16, speed: 15, size: 40, vy: -1.4 })
        burst(event, {
          count: 14,
          colors: [...STONE, ...GOLD],
          vy: -9,
          speed: 13,
          size: 32,
        })
        shakeBy(26)
        break
      case "crack":
        // A piece of its house comes off.
        ring(event, 330, GOLD, 26)
        glow(event, 300, "#ffd45a", 22)
        burst(event, {
          count: 24,
          colors: ["#d9923a", "#ffcf4a", "#e8a848", "#2fb0a0"],
          vy: -7,
          speed: 17,
          size: 46,
          spread: 60,
          life: 46,
          inFront: 8,
        })
        shakeBy(MOST_SHAKE)
        break
      case "furniture":
        // Dust, wherever something moves. What else there is to see is its own.
        dust(event, { count: 8, speed: 5 })
        if (event.what === "crash" || event.what === "breaks") {
          ring(event, 190, GOLD)
          dust(event, { count: 14, speed: 12 })
          shakeBy(18)
        }
        break
      case "find": {
        const { colors, isBlow } = findLooks[event.find]
        const { reach } = event
        if (isBlow) {
          burst(event, { count: 3, colors, vy: -5, speed: 6, size: 18 })
          glint(event, 1.2, colors[0])
          break
        }
        ring(event, reach, colors)
        if (reach > WIDE_RING) {
          for (const part of [0.35, 0.68]) ring(event, reach * part, colors)
        }
        glow(event, reach * 1.2, colors[0])
        burst(event, {
          count: Math.min(12, 3 + Math.round(reach / 40)),
          colors,
          speed: 4 + reach / 50,
          size: 22,
          inFront: 2,
        })
        pop(event, event.find)
        break
      }
      case "nip":
        burst(event, { count: 2, colors: PAPER, speed: 5, size: 16, life: 16 })
        showNip(event, run)
        break
      case "bundle":
        glow(event, 150, PRESENT[0])
        burst(event, { count: 12, colors: PRESENT, vy: -7, speed: 8, size: 24 })
        break
      case "umbrella":
        ring({ x, y: y - 130 }, 130, RAIN)
        burst(
          { x, y: y - 140 },
          { count: 14, colors: RAIN, vy: -3, speed: 9, size: 20 },
        )
        break
      case "gained": {
        const { colors } = findLooks[event.find]
        const over = { x, y: y - 150 }
        for (const reach of [90, 170]) ring(over, reach, colors)
        glow(over, 240, colors[0])
        burst(over, { count: 14, colors, speed: 9, size: 24, gravity: 0.1 })
        break
      }
      case "room": {
        for (const { picture } of pops) picture.destroy()
        pops = []
        sparks.clear()
        wrecks.clear()
        numbers.clear()
        later = []
        finale = null
        const side = Math.sign(hero.vx)
        if (hero.isGrounded) dust(event, { count: 6, vx: side * 3, speed: 5 })
        const door = shutDoor(run)
        if (door) after(SHUT_AFTER, () => shut(door, run.rooms[run.at].grid))
        break
      }
      case "swing":
      case "cards":
      case "browse":
      case "tooDear":
        break
    }
  }

  /** What a hero that is very fast leaves behind, all along its way. */
  const trail = (run: Run) => {
    const { hero, heir } = run
    const isFalling = isPlunging(hero)
    if (hero.move !== "dash" && !isFalling) return
    const colors = [...bladeLightOf(run), heroLooks[heir.hero].ownColors[0]]
    const { x, y, height, width } = hero
    for (let i = 0; i < 2; i += 1) {
      // Each in a part of its own, so that they never lie in a heap.
      const part = (i + Math.random()) / 2
      const at = isFalling
        ? { x: x + (part - 0.5) * width * 1.3, y: y - height - 20 }
        : { x: x - hero.facing * 30, y: y - 12 - part * (height - 16) }
      const color = colors[Math.floor(Math.random() * colors.length)]
      sparks.streak(at, isFalling ? Math.PI / 2 : 0, chance(46, 104), color)
    }
  }

  /** Coins ring when they touch the floor, and catch the light where they lie. */
  const glitter = (run: Run) => {
    for (const { look, age, x, y, vy, isGrounded, isTaken } of run.rooms[run.at]
      .loot) {
      if (look !== "coin" || isTaken) continue
      const hasBounced = isGrounded && vy < -3
      const isLit = isGrounded && (age + Math.floor(x)) % GLINT_EVERY === 0
      if (hasBounced || isLit) glint({ x: x + 5, y: y - 20 }, 0.6, GOLD[1])
    }
  }

  /** What is left of the boss bursts again and again, here and there. */
  const goOn = ({ at, colors, steps }: Finale) => {
    if (steps % 9 !== 0) return
    const from = { x: at.x + chance(-150, 150), y: at.y + chance(-110, 60) }
    ring(from, chance(90, 210), GOLD)
    glow(from, 260, GOLD[(steps / 9) % GOLD.length])
    burst(from, { count: 12, inFront: 2, colors, vy: -7, speed: 15, size: 42 })
    shakeBy(16)
  }

  /** Through its burst seams a quilt loses a feather now and then. */
  const leak = ({ kind, cracks, x, y, height, vx }: Foe, step: number) => {
    if (kind !== "eiderdowager" || cracks === 0) return
    if (step % Math.round(14 / cracks) !== 0) return
    burst(
      { x: x + chance(-60, 60), y: y - height * chance(0.2, 0.6) },
      {
        count: 1,
        colors: DOWN,
        vx: vx * 0.3,
        speed: 2,
        size: 30,
        gravity: 0.05,
        life: 60,
      },
    )
  }

  return {
    behind: sparks.behind,
    front: sparks.front,
    step(run, seen) {
      corner = seen
      for (const event of run.events) show(event, run)
      const { foes, props, grid } = run.rooms[run.at]
      foesBefore = foes
      propsBefore = props
      // They are read while all else stands still.
      numbers.step(corner)
      shaking *= SHAKE_FADE
      // While all stands still, the splinters hang in the air as well.
      isStill = run.freeze > 0
      if (isStill) return
      for (const foe of foes) leak(foe, run.step)
      sparks.step(grid)
      wrecks.step(grid)
      trail(run)
      showCalm(run)
      glitter(run)
      const due = later.filter(({ steps }) => steps <= 0)
      later = later.filter(({ steps }) => steps > 0)
      for (const one of later) one.steps -= 1
      for (const one of due) one.show()
      if (finale) {
        goOn(finale)
        finale =
          finale.steps > 0 ? { ...finale, steps: finale.steps - 1 } : null
      }
      for (const one of pops) {
        one.age += 1
        const part = one.age / one.steps
        // It springs up, hangs there, and shrinks away.
        const grown = Math.min(1, one.age / 7)
        const over = 1 + 0.5 * Math.sin(grown * Math.PI)
        const left = Math.min(1, (one.steps - one.age) / 8)
        one.picture.scale.set(POP_SIZE * grown * over * left)
        one.picture.y -= (POP_RISES / one.steps) * 2 * (1 - part)
        one.picture.rotation = Math.sin(one.age * 0.5) * 0.14 * (1 - part)
        if (one.age >= one.steps) one.picture.destroy()
      }
      pops = pops.filter(({ age, steps }) => age < steps)
    },
    draw(alpha) {
      sparks.draw(isStill ? 0 : alpha)
      wrecks.draw(isStill ? 0 : alpha)
      numbers.draw(alpha)
    },
    shake: () => ({
      x: chance(-shaking, shaking) * 0.7 * comfort.shake,
      y: chance(-shaking, shaking) * 0.7 * comfort.shake,
    }),
  }
}
