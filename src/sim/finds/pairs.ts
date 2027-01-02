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
    line: "Steam calls down lightning by itself, twice as hard.",
  },
  {
    both: ["cometOnALeash", "quarrelsomeKettle"],
    line: "When the comet shoots ahead, it takes the steam along.",
  },
  {
    both: ["threeLeggedMetronome", "sockThunder"],
    line: "Every crit calls down lightning.",
  },
  {
    both: ["eggshellCrown", "lateClock"],
    line: "Undo a hit, and the crown is whole again.",
  },
  {
    both: ["eggshellCrown", "sockThunder"],
    line: "Every crit calls down lightning.",
  },
  {
    both: ["tableForOne", "lastCandleEnd"],
    line: "As a giant below half health, you do four times the damage.",
  },
  {
    both: ["duchessCushion", "lateClock"],
    line: "A kill by the needles undoes the hit.",
  },
  {
    both: ["tableForOne", "dragonsLeftovers"],
    line: "As a giant, you breathe fire farther.",
  },
  {
    both: ["bottledSunset", "pottersApology"],
    line: "Enemies that burn to death explode, and set others on fire.",
  },
  {
    both: ["movingGhost", "moonInABucket"],
    line: "Enemies hit by a chair float up, too.",
  },
  {
    both: ["pottersApology", "pickledBees"],
    line: "Every explosion lets out three bees.",
  },
  {
    both: ["guestBook", "pottersApology"],
    line: "Your ghosts explode when their time is up.",
  },
  {
    both: ["leftBehindShadow", "quarrelsomeKettle"],
    line: "Enemies run to your ghost, right into the steam.",
  },
  {
    both: ["jestersApplause", "sockThunder"],
    line: "Every crit calls down lightning.",
  },
  {
    both: ["greedyWishbone", "librariansShush"],
    line: "Every kill lets you freeze the others again.",
  },
  {
    both: ["greedyWishbone", "jamJarEcho"],
    line: "Every kill gives you another spell and blast.",
  },
  {
    both: ["greedyWishbone", "jestersApplause"],
    line: "Every kill recharges the spell that doubles your damage.",
  },
  {
    both: ["upturnedPocket", "otherEnd"],
    line: "One throw, and you land behind one enemy after the other.",
  },
  {
    both: ["borrowedFace", "upturnedPocket"],
    line: "Steal from the whole room in peace, then throw it all back.",
  },
  {
    both: ["welcomeMat", "sockThunder"],
    line: "Every enemy you land on calls down lightning.",
  },
  {
    both: ["welcomeMat", "librariansShush"],
    line: "Bounce from one frozen enemy to the next, and freeze them again.",
  },
  {
    both: ["flightyCarpet", "quarrelsomeKettle"],
    line: "Steam lies on the carpet. Jump in it to fly up high.",
  },
  {
    both: ["flightyCarpet", "leftBehindShadow"],
    line: "Enemies run under the carpet, and it drops on them.",
  },
  {
    both: ["answeringMirror", "eggshellCrown"],
    line: "Dash through every attack, and the crown stays whole.",
  },
  {
    both: ["answeringMirror", "moonInABucket"],
    line: "Enemies hit by their own attack float, and take double damage.",
  },
  {
    both: ["skyNail", "moonInABucket"],
    line: "Enemies float up, and you can stay up there with them.",
  },
  {
    both: ["skyNail", "sockThunder"],
    line: "Stay in the air, and every further hit calls down lightning.",
  },
  {
    both: ["oneSkittle", "dragonsLeftovers"],
    line: "Burning enemies set fire to those they fly into.",
  },
  {
    both: ["oneSkittle", "pottersApology"],
    line: "Dead enemies fly into others, and then explode.",
  },
  {
    both: ["tuningFork", "eggshellCrown"],
    line: "The ring also does double damage.",
  },
  {
    both: ["tuningFork", "tableForOne"],
    line: "As a giant, your ring does double damage.",
  },
  {
    both: ["darningNeedle", "dragonsLeftovers"],
    line: "If one sewn enemy burns, they all do.",
  },
  {
    both: ["darningNeedle", "sockThunder"],
    line: "Lightning hits all enemies that are sewn together.",
  },
  {
    both: ["prizePumpkin", "pickledBees"],
    line: "Every pumpkin that bursts lets out three bees.",
  },
  {
    both: ["prizePumpkin", "jamJarEcho"],
    line: "Your blast bursts every glowing pumpkin near you.",
  },
  {
    both: ["tickingParcel", "tableForOne"],
    line: "Let the parcel hit you: you grow giant.",
  },
  {
    both: ["tickingParcel", "duchessCushion"],
    line: "If the parcel hits you, needles fly, too.",
  },
  {
    both: ["shopkeepersThumb", "eggshellCrown"],
    line: "Hits cost no gold while the crown is whole.",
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
