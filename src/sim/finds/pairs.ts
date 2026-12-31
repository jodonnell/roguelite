import type { FindName } from "./index"

/** Two finds that do something wonderful together. */
type Pair = Readonly<{
  both: readonly [FindName, FindName]
  /** What comes of it, for whoever has one and is offered the other. */
  line: string
}>

/** Some have a rule for it, in the file of one of them. With others it only happens. */
export const pairs: readonly Pair[] = [
  {
    both: ["quarrelsomeKettle", "sockThunder"],
    line: "Steam is a thundercloud. It strikes by itself, twice as hard.",
  },
  {
    both: ["cometOnALeash", "quarrelsomeKettle"],
    line: "The comet drags the steam along when it runs.",
  },
  {
    both: ["leftBehindShadow", "duchessCushion"],
    line: "You can plunge onto your own shadow, and bounce.",
  },
  {
    both: ["pottersApology", "pickledBees"],
    line: "Foes leave jars, and the jars have bees in them.",
  },
  {
    both: ["pottersApology", "gandersCough"],
    line: "A jar that flies bursts like an egg.",
  },
  {
    both: ["threeLeggedMetronome", "sockThunder"],
    line: "A blow on the tick brings down lightning.",
  },
  {
    both: ["tableForOne", "dragonsLeftovers"],
    line: "While you are large, every swing breathes fire.",
  },
  {
    both: ["eggshellCrown", "lastCandleEnd"],
    line: "The crown takes the wound, and the flames stay lit.",
  },
  {
    both: ["eggshellCrown", "lateClock"],
    line: "A wound that never comes mends the crown.",
  },
  {
    both: ["spareTomorrow", "greedyWishbone"],
    line: "One grabs what the other eats.",
  },
  {
    both: ["bottledSunset", "jestersApplause"],
    line: "Until the sun is down, they throw three times as many coins.",
  },
  {
    both: ["purseWithTeeth", "gandersCough"],
    line: "The purse lays an egg with every third bite.",
  },
  {
    both: ["movingGhost", "pottersApology"],
    line: "Every foe leaves a jar, and every jar calls the ghost.",
  },
  {
    both: ["cheatingRacket", "librariansShush"],
    line: "Shots that are hushed fly back at them.",
  },
  {
    both: ["movingGhost", "moonInABucket"],
    line: "Whoever is hit by a chair floats up as well.",
  },
  {
    both: ["jamJarEcho", "librariansShush"],
    line: "A spell lets the echoes out too.",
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
