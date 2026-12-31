import type { Run } from "@/src/sim/state"
import type { Find } from "./find"
import {
  foeOf,
  foesNear,
  hasFind,
  heroMiddle,
  hit,
  isRested,
  mightOf,
  putThing,
  rest,
  tell,
} from "./harm"
import { floatUp } from "./moonInABucket"

const CHAIRS = 3
const SEES = 760
const RESTS = 50
/** They come from over the hero, one after the other. */
const OVER = 190
const APART = 90
const HANGS = 12
const SPEED = 27
const FLIES_FOR = 90
const BLOW = 1

const haunt = (run: Run) => {
  if (!isRested(run, "movingGhost")) return
  const from = heroMiddle(run)
  const near = foesNear(run, from, SEES).slice(0, CHAIRS)
  if (near.length === 0) return
  rest(run, "movingGhost", RESTS)
  tell(run, "movingGhost", { x: from.x, y: from.y - OVER }, 100)
  for (let i = 0; i < CHAIRS; i += 1) {
    const foe = near[i % near.length]
    putThing(run, {
      find: "movingGhost",
      x: from.x + (i - 1) * APART,
      y: from.y - OVER,
      foe: foe.id,
      lasts: FLIES_FOR,
    })
  }
}

export const movingGhost: Find = {
  name: "A Ghost in the Removal Trade",
  line: "Nobody told him that the family has moved. Nor that he has.",
  does: "Strike any furniture, or break a jar or a chest, and a ghost throws three chairs at your foes.",
  theme: "helpers",
  on: {
    knock(run, { isHit }) {
      if (isHit) haunt(run)
    },
    propHit(run, { isBroken }) {
      if (isBroken) haunt(run)
    },
  },
  move(run, chair) {
    if (chair.age <= HANGS) return
    const foe = foeOf(run, chair.foe) ?? foesNear(run, chair, SEES)[0]
    if (!foe) {
      chair.lasts = 0
      return
    }
    const x = foe.x - chair.x
    const y = foe.y - foe.height / 2 - chair.y
    const away = Math.hypot(x, y)
    const part = Math.min(1, SPEED / (away || 1))
    chair.facing = x < 0 ? -1 : 1
    chair.x += x * part
    chair.y += y * part
    if (away > SPEED) return
    chair.lasts = 0
    tell(run, "movingGhost", chair, 36)
    hit(run, foe, mightOf(run) * BLOW, chair.x - chair.facing)
    if (hasFind(run, "moonInABucket")) floatUp(run, foe)
  },
}
