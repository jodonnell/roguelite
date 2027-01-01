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
    both: ["threeLeggedMetronome", "sockThunder"],
    line: "Every crit calls down lightning.",
  },
  {
    both: ["eggshellCrown", "lateClock"],
    line: "A healed wound mends the crown.",
  },
  {
    both: ["eggshellCrown", "sockThunder"],
    line: "Every crit calls down lightning.",
  },
  {
    both: ["tableForOne", "lastCandleEnd"],
    line: "A giant below half health deals four times the damage.",
  },
  {
    both: ["duchessCushion", "lateClock"],
    line: "Needles that kill heal the wound at once.",
  },
  {
    both: ["tableForOne", "dragonsLeftovers"],
    line: "While you are large, your fire reaches farther.",
  },
  {
    both: ["bottledSunset", "pottersApology"],
    line: "One that burns down explodes, and lights the next.",
  },
  {
    both: ["movingGhost", "moonInABucket"],
    line: "Whoever is hit by a chair floats up as well.",
  },
  {
    both: ["pottersApology", "pickledBees"],
    line: "Every explosion lets out three more bees.",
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
    line: "Every kill loads the next blast.",
  },
  {
    both: ["greedyWishbone", "jestersApplause"],
    line: "Keep killing and casting, and every hit does double damage.",
  },
  {
    both: ["upturnedPocket", "otherEnd"],
    line: "One throw, and you are behind each of them in turn.",
  },
  {
    both: ["borrowedFace", "upturnedPocket"],
    line: "Rob the whole room in peace, then throw it all back.",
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
    line: "Whoever gets an attack back floats up, and takes double damage.",
  },
  {
    both: ["skyNail", "moonInABucket"],
    line: "They float up, and you stay up there with them.",
  },
  {
    both: ["skyNail", "sockThunder"],
    line: "Stay in the air, and every further hit calls down lightning.",
  },
  {
    both: ["oneSkittle", "dragonsLeftovers"],
    line: "Burning enemies light whoever they fly into.",
  },
  {
    both: ["oneSkittle", "pottersApology"],
    line: "Kills fly on, and the one they hit may explode too.",
  },
  {
    both: ["tuningFork", "eggshellCrown"],
    line: "The ring of a crit hurts twice as much, too.",
  },
  {
    both: ["tuningFork", "tableForOne"],
    line: "A giant's ring hurts twice as much.",
  },
  {
    both: ["darningNeedle", "dragonsLeftovers"],
    line: "One burns, and all that are sewn burn.",
  },
  {
    both: ["darningNeedle", "sockThunder"],
    line: "Lightning runs along the thread to all of them.",
  },
  {
    both: ["prizePumpkin", "pickledBees"],
    line: "Every pumpkin that bursts lets out three more bees.",
  },
  {
    both: ["prizePumpkin", "jamJarEcho"],
    line: "Your blast bursts every ripe pumpkin near you.",
  },
  {
    both: ["tickingParcel", "tableForOne"],
    line: "Stay on the ground: the parcel makes you a giant.",
  },
  {
    both: ["tickingParcel", "duchessCushion"],
    line: "If the parcel hits you, needles fly as well.",
  },
  {
    both: ["shopkeepersThumb", "eggshellCrown"],
    line: "As long as the crown is whole, hits cost nothing.",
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
