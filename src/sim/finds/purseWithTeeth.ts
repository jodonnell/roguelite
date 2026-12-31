import type { Find } from "./find"
import { foeOf, nip, tell } from "./harm"

/** What it wants for a bite, and what it takes of what the hit took. */
export const BITE_COST = 2
const BITE = 0.6

export const purseWithTeeth: Find = {
  name: "The Purse with Teeth",
  line: "It loves gold the way a dog loves slippers.",
  does: `Bites whoever you hit, more than half as hard as you. Each bite eats ${BITE_COST} of your gold.`,
  on: {
    foeHit(run, { foe, x, y, damage }, isOwn) {
      const target = foeOf(run, foe)
      if (!isOwn || !target || run.gold < BITE_COST) return
      run.gold -= BITE_COST
      tell(run, "purseWithTeeth", { x, y }, 56)
      nip(run, target, damage * BITE, run.hero.x)
    },
  },
}
