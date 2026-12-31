import { mightOf } from "@/src/sim/finds/harm"
import type { Foe } from "@/src/sim/foes/foe"
import type { Blow } from "@/src/sim/heroes/knacks/knack"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { middleOf, show } from "./around"

const SPARK_SIZE = 30
const SPARK_SPEED = 17
const SPARK_STEPS = 45
/** What a spark takes, as a part of a plain blow. */
const SPARK_PART = 0.6
const FLIES_WITHIN = 620

/** Only what the hero has in its hand can be sharp. */
const isOfWeapon = ({ kind }: Pick<Blow, "kind">) =>
  kind === "swing" || kind === "plunge" || kind === "throw"

/** Whether this blow is the first that the foe feels, and a keen one. */
export const isKeen = ({ stats }: Run, blow: Blow): boolean =>
  stats.keen > 0 && !blow.foe.isNicked && isOfWeapon(blow)

/** Sends sparks from a foe to those that are nearest to it. */
const fly = (run: Run, from: Foe, count: number) => {
  const { x, y } = middleOf(from)
  const others = run.rooms[run.at].foes
    .filter((foe) => foe !== from)
    .map((foe) => {
      const to = middleOf(foe)
      const far = Math.hypot(to.x - x, to.y - y)
      return { x: to.x - x, y: to.y - y, far: Math.max(1, far) }
    })
    .filter(({ far }) => far < FLIES_WITHIN)
    .sort((a, b) => a.far - b.far)
    .slice(0, count)
  for (const way of others) {
    launch(run, {
      look: "spark",
      isFriendly: true,
      isLight: true,
      size: SPARK_SIZE,
      damage: mightOf(run) * SPARK_PART,
      gravity: 0,
      x,
      y: y + SPARK_SIZE / 2,
      vx: (way.x / way.far) * SPARK_SPEED,
      vy: (way.y / way.far) * SPARK_SPEED,
      lasts: SPARK_STEPS,
      seeks: true,
      struck: [from.id],
    })
  }
}

/** What flies off a blow, by whether it was keen and whether the foe fell. */
export const strikeSparks = (
  run: Run,
  foe: Foe,
  { isKeen, hasFelled }: Readonly<{ isKeen: boolean; hasFelled: boolean }>,
) => {
  const { stats } = run
  if (isKeen) show(run, "whetstone", "keen", middleOf(foe))
  const count = Math.max(
    isKeen ? stats.keenSparks : 0,
    hasFelled ? stats.lastSparks : 0,
  )
  if (count > 0) fly(run, foe, count)
}
