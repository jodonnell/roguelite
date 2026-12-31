import type { FoeName } from "@/src/sim/foes"

/** What gear is made of. */
export const MATERIALS = ["glass", "lead", "wax", "brass", "thread"] as const
export type Material = (typeof MATERIALS)[number]
export type Materials = Record<Material, number>

export const noMaterials = (): Materials => ({
  glass: 0,
  lead: 0,
  wax: 0,
  brass: 0,
  thread: 0,
})

/** What each foe is made of besides glass, which they all are. */
const LEFT_BY: Partial<Record<FoeName, Material>> = {
  biter: "brass",
  buttress: "lead",
  candleback: "wax",
  dingle: "brass",
  eiderdowager: "thread",
  huffkin: "thread",
  hundredwight: "lead",
  leaflet: "thread",
  moonbob: "glass",
  omnibus: "lead",
  overdue: "thread",
  puddlewick: "wax",
  sloshpot: "glass",
  stenotaph: "lead",
  tollcrab: "brass",
  treble: "brass",
}

export const leftBy = (foe: FoeName): Material => LEFT_BY[foe] ?? "glass"

/** The foes that leave it, for who wants more. */
export const leaversOf = (material: Material): FoeName[] =>
  (Object.keys(LEFT_BY) as FoeName[]).filter((foe) => LEFT_BY[foe] === material)
