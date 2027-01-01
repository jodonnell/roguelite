import { champions } from "@/src/sim/champions"
import { type FoeName, foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import type { FurnitureName } from "@/src/sim/furniture"
import type { ShotLook } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { traps } from "@/src/sim/traps"
import { lordLookOf } from "../lords"

/*
 * The storybook has its jokes about who felled an heir. This says it plainly: by whom,
 * and with what, so that the next one knows what to look out for.
 */

const THROWN: Partial<Record<ShotLook, string>> = {
  alarm: "an alarm clock",
  ball: "a rolling ball of ink",
  bell: "a thrown bell",
  blot: "a blob of ink",
  boot: "a thrown boot",
  broth: "hot soup",
  cloche: "a silver dome",
  plate: "a flying plate",
  pudding: "a burning pudding",
  button: "a flying button",
  candle: "a falling candle",
  chick: "a flying chick",
  chip: "a splinter of bronze",
  clapper: "the clapper of a bell",
  crown: "a rolling coin",
  down: "a falling feather",
  drop: "a drop of hot wax",
  ember: "a flying ember",
  florin: "a falling coin",
  groan: "a low note along the floor",
  gust: "a gust of wind",
  heirloom: "a thrown keepsake",
  honk: "a honk",
  hoop: "a rolling hoop",
  hoot: "a hoot",
  knell: "a ring of sound",
  masonry: "a stone from the ceiling",
  mothball: "a mothball",
  note: "a note of music",
  ounce: "a thrown weight",
  pillow: "a falling pillow",
  pin: "a rolling pin",
  pip: "a flying seed",
  plumb: "a weight on a line",
  puddle: "fire on the floor",
  puff: "a ball of dust",
  quaver: "a falling note",
  quill: "a flying feather",
  seed: "a flying seed",
  shard: "a splinter in the floor",
  sheep: "a sheep that was being counted",
  slate: "a flying slate",
  slipper: "a thrown slipper",
  sprout: "a thistle on the floor",
  squeal: "a high note",
  star: "a falling star",
  tome: "a falling book",
  wave: "a wave along the floor",
}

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
  const who = whoIs(by.kind, by.isChampion)
  if (felledWith === "touch") return `running into ${who}`
  if (felledWith === "attack") return `an attack of ${who}`
  const thrown = felledWith && THROWN[felledWith]
  return thrown ? `${thrown}, from ${who}` : null
}

/** In plain words by whom and with what an heir was felled, if there is more to say. */
export const whatDidIt = (
  run: Pick<Run, "felledBy" | "felledWith">,
): string | null => {
  const thing = thingIn(run)
  return thing && `The last hit: ${thing}`
}
