import { champions } from "@/src/sim/champions"
import { type FoeName, foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import type { FurnitureName } from "@/src/sim/furniture"
import type { ShotLook } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { traps } from "@/src/sim/traps"
import { lordLookOf, ofLords } from "../lords"

/*
 * The storybook has its jokes about who felled an heir. This says it plainly: by whom,
 * and with what, so that the next one knows what to look out for.
 */

const THROWN: Partial<Record<ShotLook, string>> = {
  ball: "a rolling ball of ink",
  blot: "a blob of ink",
  candle: "a falling candle",
  chick: "a flying chick",
  crown: "a rolling coin",
  drop: "a drop of hot wax",
  ember: "a flying ember",
  florin: "a falling coin",
  gust: "a gust of wind",
  heirloom: "a thrown keepsake",
  hoot: "a hoot",
  knell: "a ring of sound",
  masonry: "a stone from the ceiling",
  note: "a note of music",
  pin: "a rolling pin",
  pip: "a flying seed",
  puddle: "fire on the floor",
  seed: "a flying seed",
  slate: "a flying slate",
  sprout: "a thistle on the floor",
  star: "a falling star",
  tome: "a falling book",
  wave: "a wave along the floor",
}

/** What only a lord throws goes by what its file calls it. */
const lordThrown: Partial<Record<ShotLook, string | null>> = Object.assign(
  {},
  ...Object.values(ofLords("called")),
)

const PIECES: Partial<Record<FurnitureName, string>> = {
  chandelier: "a falling chandelier",
  cheese: "a rolling cheese",
  flatIron: "a falling iron",
  greatRecord: "the echo of a blow",
  inkNib: "a falling drop of ink",
  mouseTrap: "a mouse trap",
  ownHouse: "a swinging house",
  readingPile: "a falling pile of books",
  saw: "a falling floor",
  thrownBell: "a thrown bell",
  toyRam: "a toy ram",
  whaleTail: "the tail of a whale",
}

/** These go by a name of their own, and so do some lords. */
const NAMED: readonly FoeName[] = ["cousin"]
const withA = (name: string) => `${/^[AEIOU]/.test(name) ? "an" : "a"} ${name}`
const whoIs = (kind: FoeName, isChampion: boolean) => {
  const champion = isChampion ? champions[kind] : undefined
  if (champion) return champion.name
  const { name, isBoss }: FoeKind = foes[kind]
  if (NAMED.includes(kind) || lordLookOf(kind)?.isOwnName) return name
  if (name.startsWith("The ")) return `the ${name.slice(4)}`
  return isBoss ? `the ${name}` : withA(name)
}

const thingIn = ({
  felledBy: by,
  felledWith,
}: Pick<Run, "felledBy" | "felledWith">): string | null => {
  if (by?.type === "spikes") return "spikes on the floor"
  if (by?.type === "trap") return `a trap, the ${traps[by.kind].name}`
  if (by?.type === "piece") return PIECES[by.kind] ?? null
  if (by?.type !== "foe") return null
  if (felledWith === "attack") return null
  const who = whoIs(by.kind, by.isChampion)
  if (felledWith === "touch") return `running into ${who}`
  const thrown = felledWith && (THROWN[felledWith] ?? lordThrown[felledWith])
  return thrown ? `${thrown}, from ${who}` : null
}

/**
 * In plain words by whom and with what an heir was felled, if there is more to say: that a
 * foe struck is said by its picture already.
 */
export const whatDidIt = (
  run: Pick<Run, "felledBy" | "felledWith">,
): string | null => {
  const thing = thingIn(run)
  return thing && `The last hit: ${thing}`
}
