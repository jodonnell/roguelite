import type { Branch } from "@/src/sim/upgrades/upgrade"

/**
 * The feathers of each branch: in the dark, in between and in the light. From the
 * left to the right they go round like a rainbow, without the red of danger.
 */
export const BRANCH_COLORS: Readonly<
  Record<Branch, readonly [string, string, string]>
> = {
  gold: ["#c07a1e", "#eaa62e", "#ffd45a"],
  finds: ["#5a3ab0", "#8258dc", "#b896ff"],
  dash: ["#15798a", "#2aa8b4", "#7ae8e0"],
  strike: ["#2a4fb4", "#3f78e0", "#8ac0ff"],
  plunge: ["#6a86b8", "#a4c0e4", "#ecf6ff"],
  knack: ["#a03a98", "#d060c4", "#ff9eea"],
  life: ["#2a7a4a", "#46a85a", "#9ae68a"],
  angler: ["#1e7a8a", "#36a4ac", "#8ae4dc"],
  beekeeper: ["#c8861a", "#f4b02e", "#ffe07a"],
  bellguard: ["#a8742a", "#d89e44", "#ffd88a"],
  doorward: ["#2a7a62", "#42a486", "#94e2c4"],
  foxglove: ["#8a3aa0", "#b85ad0", "#eaa0f8"],
  grandmother: ["#5a62b8", "#828cdc", "#bcc6ff"],
  magpie: ["#34507a", "#5480b0", "#b4dcf4"],
  miller: ["#a88a5a", "#d8bc88", "#fff0cc"],
  warhorse: ["#7a5a8c", "#a482b8", "#dcc0ea"],
}
