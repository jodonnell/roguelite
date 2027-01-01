import { boxOf } from "@/src/sim/body"
import { chargeSpell } from "@/src/sim/conjure"
import { bearBounce, isFedUp } from "@/src/sim/foes/fedUp"
import type { Foe } from "@/src/sim/foes/foe"
import { bounce } from "@/src/sim/hero"
import { spells } from "@/src/sim/spells"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import { isHeavy } from "@/src/sim/tricks/around"
import type { Find } from "./find"
import { hit, mightOf, putThing, tell } from "./harm"
import { bringSpell } from "./spellbook"

const BLOW = 1.2
/** It throws up at least so fast, and higher while jump is held. */
const SPRING = 18
const HIGH_SPRING = 23
/** The part of a spell that each landing brings. */
const CHARGE = 0.4
/** Feet that were no deeper in a foe than this have come from above. */
const DEEP = 22
/** For so long the mat lies on whoever was trodden on. */
export const MAT_LIES = 46
/** It sees stars for less than a high bounce takes, so it is awake for the next. */
const DAZES = 30

/** The foe that the feet have just come down on. */
const trodden = (run: Run): Foe | undefined => {
  const { hero } = run
  if (hero.isGrounded || hero.vy <= 0) return undefined
  if (hero.move !== "free" && hero.move !== "swing") return undefined
  const { left, right } = boxOf(hero)
  return run.rooms[run.at].foes.find(
    (foe) =>
      foe.safeSteps === 0 &&
      !isFedUp(foe) &&
      boxesOf(foe).some(
        (box) =>
          box.left < right &&
          left < box.right &&
          hero.wasY <= box.top + DEEP &&
          hero.y >= box.top,
      ),
  )
}

/** Has the hero spring off a foe that it lands on, before that can hurt it. */
const landOnFoes = (run: Run) => {
  const foe = trodden(run)
  if (!foe) return
  const { hero, stats, events } = run
  const { x, y } = hero
  bounce(hero, stats, events)
  hero.vy = -Math.max(stats.bounce, hero.held.jump ? HIGH_SPRING : SPRING)
  bearBounce(foe, run)
  tell(run, "welcomeMat", { x, y }, 90)
  putThing(run, {
    find: "welcomeMat",
    x: foe.x,
    y: foe.y - foe.height,
    foe: foe.id,
    lasts: MAT_LIES,
  })
  const { length: before } = events
  hit(run, foe, mightOf(run) * BLOW, x)
  if (!isHeavy(foe)) foe.dazedSteps = Math.max(foe.dazedSteps, DAZES)
  if (!run.spell) return
  // A guard that takes it brings nothing.
  const landed = events.slice(before).filter(({ type }) => type === "foeHit")
  chargeSpell(run, landed.slice(0, 1), spells[run.spell.name].cost * CHARGE)
}

export const welcomeMat: Find = {
  name: "The Welcome Mat",
  line: "It says: come in. It doesn't say how.",
  does: "Land on enemies: bounce, and charge your spell.",
  more: "Hold jump to bounce higher.",
  theme: "spells",
  found: bringSpell,
  meets: landOnFoes,
  move(run, mat) {
    const foe = run.rooms[run.at].foes.find(({ id }) => id === mat.foe)
    if (!foe) return
    mat.x = foe.x
    mat.y = foe.y - foe.height
  },
}
