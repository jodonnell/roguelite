import type { QuirkEvent } from "@/src/sim/quirks/events"

/** What it says of its other oddity, if it has a second one. */
export const ODD_LINES: Readonly<
  Partial<Record<QuirkEvent["type"], readonly string[]>>
> = {
  bow: [
    "% bowed. It was the least one could do.",
    "Manners, wrote %, cost nothing but time.",
  ],
  honk: [
    "The goose will be played by a goose.",
    "The goose did that. The goose does that.",
  ],
  gobble: [
    "The cake is no longer part of this story.",
    "The goose had the last bite, and the first.",
  ],
  clap: [
    "The applause is only in this version.",
    "% paused here for the flowers.",
  ],
  boo: ["The critics were in tonight."],
  echo: ["The shadow agreed, a little later."],
  bolt: [
    "The weather took it badly.",
    "There were bright spells, one of them direct.",
  ],
  douse: ["The cloud put it out, and looked pleased."],
  sneeze: ["Bless you, wrote %, to %.", "A wind rose, from the nose."],
  doze: [
    "This chapter is told lying down.",
    "Zzz is not spelled the same everywhere.",
  ],
  wake: ["Where were we, said %."],
  helpedUp: [
    "The chairwoman would not hear of it.",
    "Death came for %, and met the chairwoman.",
  ],
  hatOn: [
    "It suited nobody, so % wore it.",
    "One more hat, and we lose the moon.",
  ],
  hatsOff: ["Hats off, as they say, to %."],
  ranDown: ["The hero ran down. Please wind."],
  politeKnock: ["% knocked. It is that kind of story."],
  band: [
    "Music: three mice. Words: %.",
    "The band would like it known that it was not asked.",
  ],
  caught: [
    "It was a clean fight, on one side.",
    "% had not been dried properly.",
  ],
  quake: [
    "The hero came down. So did some of the castle.",
    "Somewhere below, a plate fell off a wall.",
  ],
  opened: [
    "It was just what % had always wanted.",
    "Many happy returns, said the room.",
  ],
  caseBurst: [
    "A sock is also a kind of argument.",
    "% had wondered where that was.",
  ],
  given: [
    "The jar was a better listener than most.",
    "All it took was a kind word, and an hour.",
  ],
}
