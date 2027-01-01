import { middleOf } from "@/src/sim/body"
import { healthOfChampion } from "@/src/sim/champions/crown"
import { type Foe, foeWith } from "@/src/sim/foes/foe"
import { hasQuirk } from "@/src/sim/quirks"
import { kindOf } from "@/src/sim/stepFoes"
import { glassOf } from "../champions/glassOf"
import { heroLooks } from "../heroes"
import { boastOf } from "../quirks/boasts"
import { mustBeSeen } from "../sparks/place"
import { GOLD, PAPER, WHITE, bladeLightOf, wayTo } from "./look"
import type { Shows } from "./show"

const HURT = ["#ff5a3c", "#ff9a7a", "#c8344a"]

/** Of a crit. */
const CRIT = ["#fff6c0", "#ffc928", "#b98aff"]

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
      isMuffled = false,
      isLight = false,
      isCrit = false,
    },
    { burst, crack, ring, glow, glint, numbers, say, shakeBy, before, comfort },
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
      from: { x: x - (direction * width) / 4, y },
      direction,
      to: { x: x + direction * (width / 2 + 14), y: y - height / 2 - 30 },
      colors: splinters,
      busy: mustBeSeen(run),
      isQuiet: isMuffled,
      isCrit,
    }
    if (hasQuirk(run.heir, "exaggerates")) {
      told += 1
      const { to, busy } = blow
      say(boastOf(told), to, { color: "#ffe9a0", size: 0.72, busy })
    } else if (comfort.numbers) numbers.hit(blow)
    if (isMuffled) {
      // It is seen to do little, so that a full blow is known when it lands.
      const edge = { x: x - (direction * width) / 3, y }
      burst(edge, { count: 3, colors: PAPER, speed: 5, size: 16, life: 16 })
      shakeBy(2)
      return
    }
    if (isCrit) {
      // A star that no other blow has.
      ring({ x, y }, Math.max(width, height) * 0.9, CRIT)
      glow({ x, y }, 260, CRIT[1], 14)
      glint({ x, y }, 2.6, CRIT[0])
      burst({ x, y }, { count: 8, colors: CRIT, speed: 13, size: 26 })
    }
    // Many small hits, one after the other, must not hide what is hit.
    if (run.stats.repeats || isLight) {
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
  clang(event, { burst, crack, glint, say, shakeBy }, run) {
    const { x, y } = event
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
    say("clang!", { x, y: y - 70 }, { color: "#ffe08a", busy: mustBeSeen(run) })
    shakeBy(5)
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
