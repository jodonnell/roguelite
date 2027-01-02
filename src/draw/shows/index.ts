import type { HeroName } from "@/src/sim/heroes"
import { OWN_WAYS } from "@/src/sim/trial"
import type { Scenes } from "./scene"

/** What each hero shows of itself. A test plays them all, so they do what they say. */
export const shows: Readonly<Record<HeroName, Scenes>> = {
  angler: {
    attack: {
      keys: ["attack", "attack"],
      row: "..@.c..c.",
      beats: [[16], [3, "attack"], [30], [3, "attack"], [40]],
      deeds: OWN_WAYS.angler,
    },
    dash: {
      keys: ["dash"],
      row: ".@..c....",
      beats: [[20], [14, "dash", "right"], [6, "right"], [50]],
      deeds: ["surface"],
    },
    knack: {
      keys: ["spell"],
      row: ".@....c..",
      beats: [[14], [64, "spell"], [10], [3, "attack"], [40]],
      deeds: ["scoop", "bite"],
    },
  },
  beekeeper: {
    attack: {
      keys: ["attack"],
      row: "..@.c....",
      beats: [[20], [30, "attack"], [50, "left"]],
      deeds: OWN_WAYS.beekeeper,
    },
    dash: {
      keys: ["dash"],
      row: "@...c....",
      beats: [[20], [12, "dash", "up"], [34, "dash", "right"], [40]],
      deeds: ["carry"],
    },
    knack: {
      keys: ["attack", "spell"],
      row: ".@..c..c.",
      beats: [[14], [3, "attack"], [22], [34, "spell"], [34, "right"], [20]],
      deeds: ["fling"],
    },
  },
  bellguard: {
    attack: {
      keys: ["attack"],
      row: "..@.c....",
      beats: [
        [20],
        [3, "attack"],
        [14],
        [3, "attack"],
        [14],
        [3, "attack"],
        [50],
      ],
      deeds: OWN_WAYS.bellguard,
    },
    dash: {
      keys: ["dash"],
      row: "@...c..##",
      beats: [[20], [3, "dash", "right"], [70]],
      deeds: ["rammed"],
    },
    knack: {
      keys: ["spell"],
      row: "...@.c...",
      isFight: true,
      beats: [[90], [44, "spell"], [3, "spell", "attack"], [60]],
      deeds: ["ring", "caught"],
    },
  },
  doorward: {
    attack: {
      keys: ["spell", "attack"],
      row: "...@.c...",
      beats: [[14], [3, "spell"], [18, "left"], [10], [3, "attack"], [46]],
      deeds: OWN_WAYS.doorward,
    },
    dash: {
      keys: ["dash"],
      row: "@...c....",
      beats: [[16], [44, "dash", "right"], [30]],
      deeds: ["sledge"],
    },
    knack: {
      keys: ["spell"],
      row: "...@.c...",
      beats: [[16], [3, "spell"], [34], [3, "spell"], [36]],
      deeds: ["burst 0", "let out"],
    },
  },
  foxglove: {
    attack: {
      keys: ["attack"],
      row: ".@....c..",
      beats: [
        [16],
        [3, "attack"],
        [16],
        [3, "attack"],
        [18],
        [50, "attack"],
        [50],
      ],
      deeds: OWN_WAYS.foxglove,
    },
    dash: {
      keys: ["dash"],
      row: "..@.c....",
      beats: [[24], [3, "dash", "right"], [60]],
      deeds: ["blink"],
    },
    knack: {
      keys: ["spell", "attack"],
      row: ".@....c..",
      beats: [
        [16],
        [3, "spell"],
        [40],
        [3, "attack"],
        [16],
        [3, "attack"],
        [60],
      ],
      deeds: ["root"],
    },
  },
  grandmother: {
    attack: {
      keys: ["attack"],
      row: "..@...c..",
      beats: [[20], [3, "attack"], [44], [3, "attack"], [50]],
      deeds: OWN_WAYS.grandmother,
    },
    dash: {
      keys: ["dash", "attack"],
      row: "....@.c..",
      isFight: true,
      // Only a blow that she steps out of can be answered.
      beats: [[62], [3, "dash"], [6], [3, "attack"], [60]],
      deeds: ["riposte"],
    },
    knack: {
      keys: ["spell"],
      row: ".@....c..",
      beats: [
        [20],
        [3, "spell"],
        [30],
        [3, "spell"],
        [40],
        [3, "attack"],
        [40],
      ],
      deeds: ["sew", "tug"],
    },
  },
  magpie: {
    attack: {
      keys: ["dash", "attack"],
      row: "..@.c....",
      beats: [[20], [3, "dash", "right"], [14], [50, "attack"], [30]],
      deeds: OWN_WAYS.magpie,
    },
    dash: {
      keys: ["dash"],
      row: "..@.c....",
      beats: [[20], [3, "dash", "right"], [22], [3, "dash", "left"], [44]],
      deeds: ["marked"],
    },
    knack: {
      keys: ["spell", "spell"],
      row: "..@.c....",
      beats: [
        [20],
        [3, "spell"],
        [22, "left"],
        [2, "right"],
        [3, "spell"],
        [26, "left"],
        [24],
      ],
      deeds: ["threw"],
    },
  },
  miller: {
    attack: {
      keys: ["attack"],
      row: "..@.c....",
      beats: [[16], [56, "attack"], [70]],
      deeds: OWN_WAYS.miller,
    },
    dash: {
      keys: ["dash"],
      row: "@...c.c..",
      beats: [[20], [60, "dash", "right"], [40]],
      deeds: ["dash"],
    },
    knack: {
      keys: ["spell", "attack"],
      row: ".@..c....",
      beats: [[20], [3, "spell"], [30], [20, "attack"], [60]],
      deeds: ["boom"],
    },
  },
  warhorse: {
    attack: {
      keys: ["attack"],
      row: ".....@.c.",
      beats: [[20], [3, "attack"], [30], [14, "left"], [20]],
      deeds: OWN_WAYS.warhorse,
    },
    dash: {
      keys: ["dash"],
      row: "@..c.....",
      beats: [
        [8],
        [26, "spell"],
        [6, "right"],
        [3, "dash"],
        [26, "left"],
        [30],
      ],
      deeds: ["wheel"],
    },
    knack: {
      keys: ["spell"],
      row: "@....c...",
      beats: [[20], [3, "spell"], [27, "right"], [3, "spell"], [50]],
      deeds: ["ride", "stamp"],
    },
  },
}
