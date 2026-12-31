import type { GiftKind } from "./gift"

/** Those that only make the hero a little different. */
export const plain = {
  stool: {
    title: "The Stool Comes Too",
    does: "One more jump in the air. It is always just where you need it.",
    boon: { stat: "airJumps", plus: 1 },
  },
  sheet: {
    title: "Somebody's Pillowcase",
    does: "Hold jump, and you come down slowly.",
    boon: { stat: "floatSpeed", plus: 8, times: 0.6 },
  },
  pinch: {
    title: "Salt, on Your Shoulder",
    does: "Blows sting a fifth more where a foe is open to them.",
    boon: { stat: "edge", times: 1.2 },
  },
  key: {
    title: "A Key, Still Warm",
    does: "It winds you up: you can dash again a quarter sooner.",
    boon: { stat: "dashRest", times: 0.75 },
  },
  waltz: {
    title: "Her Last Turn",
    does: "You can dash again nearly twice as soon. You hum.",
    boon: { stat: "dashRest", times: 0.55 },
  },
  flattering: {
    title: "A Flattering Likeness",
    does: "You look healthier: 14 more health.",
    boon: { stat: "health", plus: 14 },
  },
  frightful: {
    title: "A Frightful Likeness",
    does: "Foes have seen it. You hit a tenth harder.",
    boon: { stat: "damage", times: 1.1 },
  },
  honour: {
    title: "Honor, Slightly Used",
    does: "Your first blow at each foe is a third harder.",
    boon: { stat: "keen", plus: 0.33 },
  },
} satisfies Readonly<Record<string, GiftKind>>
