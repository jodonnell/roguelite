import type { Find } from "./find"
import { foeOf, forceOf, isRested, nip, rest, save, tell } from "./harm"

/** What it wants for a bite, and what it takes of what the hit took. */
export const BITE_COST = 2
const BITE = 0.45
/** For so long it chews. What is hit by then is in the next bite. */
const CHEWS = 24

export const purseWithTeeth: Find = {
  name: "The Purse with Teeth",
  line: "It loves gold the way a dog loves slippers.",
  does: `Bites whoever you hit, nearly half as hard as you. Each bite eats ${BITE_COST} of your gold. Then it chews for a moment.`,
  on: {
    foeHit(run, { foe, x, y, damage }, isOwn) {
      const target = foeOf(run, foe)
      if (!isOwn || !target || run.gold < BITE_COST) return
      const bite = save(run, "purseWithTeeth", forceOf(run, foe, damage) * BITE)
      if (!isRested(run, "purseWithTeeth")) return
      run.finds.saved.purseWithTeeth = 0
      rest(run, "purseWithTeeth", CHEWS)
      run.gold -= BITE_COST
      tell(run, "purseWithTeeth", { x, y }, 56)
      nip(run, target, bite, run.hero.x)
    },
  },
}
