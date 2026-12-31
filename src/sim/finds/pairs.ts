import type { FindName } from "./index"

/** Two finds that do something wonderful together. */
type Pair = Readonly<{
  both: readonly [FindName, FindName]
  /** What comes of it, for whoever has one and is offered the other. */
  line: string
}>

/** None of these is a rule of its own: it all comes from what the two do. */
export const pairs: readonly Pair[] = [
  {
    both: ["quarrelsomeKettle", "sockThunder"],
    line: "Lightning strikes twice as hard in steam.",
  },
  {
    both: ["quarrelsomeKettle", "leftBehindShadow"],
    line: "One dash leaves both, and nobody likes a shadow in a fog.",
  },
  {
    both: ["sockThunder", "duchessCushion"],
    line: "Every bounce bursts below you and strikes from above.",
  },
  {
    both: ["pottersApology", "pickledBees"],
    line: "Foes leave jars, and jars have bees for the next foe.",
  },
  {
    both: ["pottersApology", "gandersCough"],
    line: "Jars are gold, and gold is eggs.",
  },
  {
    both: ["jamJarEcho", "threeLeggedMetronome"],
    line: "An echo is a hit too, so the third one comes sooner.",
  },
  {
    both: ["tableForOne", "dragonsLeftovers"],
    line: "Each room you win fills you with fire for the next.",
  },
  {
    both: ["spareTomorrow", "lastCandleEnd"],
    line: "You get up with so little health that you burn at once.",
  },
  {
    both: ["eggshellCrown", "lastCandleEnd"],
    line: "It never takes long until you burn, and you burn hotter.",
  },
  {
    both: ["bottledSunset", "jestersApplause"],
    line: "If the light fells one, all the others stop to clap.",
  },
]

/** What a find makes together with one of these, if it does. */
export const pairOf = (
  name: FindName,
  has: readonly FindName[],
): Pair | undefined =>
  pairs.find(
    ({ both: [one, other] }) =>
      (one === name && has.includes(other)) ||
      (other === name && has.includes(one)),
  )
