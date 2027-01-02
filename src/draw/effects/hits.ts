import { middleOf } from "@/src/sim/body"
import { healthOfChampion } from "@/src/sim/champions/crown"
import { type Foe, foeWith } from "@/src/sim/foes/foe"
import { hasQuirk } from "@/src/sim/quirks"
import { kindOf } from "@/src/sim/stepFoes"
import { glassOf } from "../champions/glassOf"
import { heroLooks } from "../heroes"
import { boastOf } from "../quirks/boasts"
import { mustBeSeen } from "../sparks/place"
import { markColors, markOf, throws } from "../marks"
import { chance } from "../between"
import { chipsOf, roomForChips } from "./chips"
import { PAPER, bladeLightOf, wayTo } from "./look"
import type { Shows } from "./show"

const HURT = ["#ff5a3c", "#ff9a7a", "#c8344a"]

/** Of a crit. */
const CRIT = ["#fff6c0", "#ffc928", "#b98aff"]

/** Of a blow that does little or nothing. */
const DULL = ["#8b8a9c", "#b4b3c2", "#6e6d80"]
const DULL_SPARKS = {
  count: 4,
  colors: DULL,
  vy: -3,
  speed: 4,
  size: 15,
  life: 14,
  headStart: 2,
  inFront: 1,
}

/** A mark is as large as the foe lets it be: of its width and height together. */
const MARK_ROOM = 185
const LEAST_ROOM = 105
const MOST_ROOM = 235
/** No mark is deeper in a great foe than this, as nobody gets so far. */
const DEEPEST = 95
/** Of a mark that one of many quick blows leaves, and of the blow that fells. */
const SMALL = 0.8
const FELLED = 1.3

/** What is knocked out of a foe flies up by so much more, and is so much larger. */
const RISES = 4
const LARGER = 1.35

/** How many blows were boasted of, as no two are told alike. */
let told = 0
const healthOf = ({ kind, reign }: Foe) =>
  reign ? healthOfChampion(kind) : kindOf(kind).health

/** Blows that land. */
export const hits = {
  foeHit(
    {
      x,
      y,
      foe: id,
      damage,
      direction,
      isDull = false,
      isLight = false,
      isCrit = false,
      by,
    },
    { burst, ring, glow, glint, marks, numbers, say, before, comfort },
    run,
  ) {
    const { foes } = run.rooms[run.at]
    const left = foes.find((foe) => foe.id === id)
    const foe = left ?? before.foes.find((other) => other.id === id)
    if (!foe) return
    const { width, height } = foe
    const health = healthOf(foe)
    const { splinters } = glassOf(foe)
    const blow = {
      key: `foe ${id}`,
      damage,
      health,
      hasFelled: !left,
      // Its face is to be seen, so the number springs up at its head.
      from: { x, y: y - height * 0.45 },
      direction,
      to: { x: x + direction * (width / 2 + 14), y: y - height / 2 - 30 },
      colors: splinters,
      busy: mustBeSeen(run),
      isQuiet: isDull,
      isDull,
      isCrit,
    }
    if (hasQuirk(run.heir, "exaggerates")) {
      told += 1
      const { to, busy } = blow
      say(boastOf(told), to, { color: "#ffe9a0", size: 0.72, busy })
    } else if (comfort.numbers) numbers.hit(blow)
    if (isDull) {
      // It is seen to do little, so that a full blow is known when it lands.
      const edge = { x: x - (direction * width) / 3, y }
      burst(edge, { ...DULL_SPARKS, vx: -direction * 7 })
      return
    }
    if (isCrit) {
      // A star that no other blow has.
      ring({ x, y }, Math.max(width, height) * 0.9, CRIT)
      glow({ x, y }, 260, CRIT[1], 14)
      glint({ x, y }, 2.6, CRIT[0])
      burst({ x, y }, { count: 8, colors: CRIT, speed: 13, size: 26 })
    }
    // One blow that hits many is one blow: each of them gets a part of it.
    const many = run.events.filter(({ type }) => type === "foeHit").length
    const share = Math.min(1, damage / health)
    const much = (0.95 + share * 0.75) / Math.sqrt(many)
    const { hero } = run
    // It lands on the side where the hero is, as a slam also hits behind him.
    const side = Math.sign(x - hero.x)
    const isDown = by === "plunge"
    const at = {
      x: isDown ? x : x - side * width * 0.3,
      y: isDown ? y - height * 0.3 : y,
    }
    const [, bladeLight] = bladeLightOf(run)
    const name = markOf(run, by)
    const { along, up, apart, size, many: few, isThrough } = throws[name]
    // Many small hits, one after the other, must not hide what is hit.
    const isSmall = run.stats.repeats || isLight
    const room = Math.min(MOST_ROOM, Math.max(LEAST_ROOM, width + height))
    const strong = isSmall ? SMALL : 0.8 + 0.5 * share
    // Who pecks stands right before the foe, so they are seen over its shoulder.
    const aside = isSmall ? chance(-0.25, -0.05) * height : 0
    // On the foe itself, wherever it is by now, as the weapon covers where it has landed.
    const part = isSmall ? 0.95 : isThrough ? 0.84 : 0.62
    const deep = Math.min(DEEPEST, width * part) - width / 2
    const on = left ? { x: left.x, y: left.y - height / 2 } : { x, y }
    marks.show(
      { x: on.x + (isDown ? 0 : side * deep), y: on.y + aside },
      {
        name,
        foe: id,
        direction,
        isDown,
        color: (run.weapon && markColors[run.weapon]) || bladeLight,
        size: (room / MARK_ROOM) * strong * (left ? 1 : FELLED),
        freeze: run.freeze,
      },
      left,
    )
    // What goes through a foe throws its glass out at the back.
    const out = isThrough ? { x: x + direction * width * 0.4, y } : at
    const chips = chipsOf(foe.kind, splinters)
    const flies = {
      bit: chips.bit,
      colors: chips.colors,
      gravity: chips.gravity,
      drag: chips.drag,
      life: chips.life,
      vx: direction * along,
      vy: -up,
      headStart: 2,
    }
    if (isSmall) {
      burst(out, { ...flies, count: 2, speed: 4, size: 17, inFront: 1 })
      return
    }
    glow({ x, y }, 170 * much, bladeLight, 12)
    const others = foes.filter((other) => other.id !== id)
    const free = roomForChips(foe, others)
    // Out of its upper half, or all of them would be behind the foe itself.
    burst(
      { x: out.x, y: isDown ? out.y : out.y - height * 0.2 },
      {
        ...flies,
        vy: -up - RISES,
        count: Math.ceil((3 + 7 * much) * few * chips.many * free),
        speed: apart,
        size: (20 + 12 * share) * size * chips.size * LARGER,
        inFront: free < 1 ? 2 : 6,
      },
    )
  },
  /** The small harm that finds do. It goes to the number of the blows, if there is one. */
  nip(event, { burst, numbers, before }, run) {
    const { x, y, foe: id, damage } = event
    burst(event, { count: 2, colors: PAPER, speed: 5, size: 16, life: 16 })
    const { foes } = run.rooms[run.at]
    const left = foes.find((foe) => foe.id === id)
    const foe = left ?? before.foes.find((other) => other.id === id)
    if (!foe) return
    const side = id % 2 ? 1 : -1
    const { width, height } = foe
    const health = healthOf(foe)
    numbers.hit({
      key: `foe ${id}`,
      isQuiet: true,
      damage,
      health,
      hasFelled: false,
      from: { x, y },
      direction: side,
      to: { x: x + side * (width / 2 + 14), y: y - height / 2 - 24 },
      colors: glassOf(foe).splinters,
      busy: mustBeSeen(run),
    })
  },
  clang(event, { burst, glint, say, shakeBy }, run) {
    const { x, y } = event
    // Nothing bright: that is for blows that do something.
    burst(event, { ...DULL_SPARKS, vx: -event.direction * 11, count: 6 })
    const above = { x, y: y - 70 }
    say("clank", above, { color: DULL[1], size: 0.5, busy: mustBeSeen(run) })
    shakeBy(2)
    // And then where it would have got through, in so many words.
    const foe = foeWith(run, event.foe)
    if (!foe || !event.opens) return
    const isBehind = event.opens === "behind"
    const aside = isBehind ? -foe.facing * (foe.width / 2 + 10) : 0
    const up = isBehind ? foe.height / 2 : foe.height
    const open = { x: foe.x + aside, y: foe.y - up }
    glint(open, 1.6)
    if (foe.clangs > 1) return
    // Over the head of a hero who stands right before it.
    const where = { x: open.x + aside, y: foe.y - foe.height - 130 }
    say(isBehind ? "from behind!" : "from above!", where, {
      color: "#bfe4ff",
      size: 0.8,
    })
  },
  heroHurt(
    event,
    { burst, crack, ring, glow, numbers, shakeBy, comfort },
    run,
  ) {
    const { x, y } = event
    const { hero } = run
    const { ownColors } = heroLooks[run.heir.hero]
    const chest = middleOf(hero)
    const side = Math.sign(hero.vx)
    ring(chest, 130, HURT, 18)
    glow(chest, 230, "#ff3a1e", 20)
    // Why it was hit: whoever did it is lit for a moment as well.
    const foe = foeWith(run, event.foe)
    if (foe) {
      const middle = { x: foe.x, y: foe.y - foe.height / 2 }
      glow(middle, foe.height * 1.6 + 60, HURT[0], 24)
    }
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
    if (comfort.numbers && event.damage > 0) {
      numbers.lose(
        event.damage,
        // It flies the way that the hero does, and off the foe.
        { x: x + side * 90, y: y - 190 },
        mustBeSeen(run),
      )
    }
    shakeBy(20)
  },
} satisfies Partial<Shows>
