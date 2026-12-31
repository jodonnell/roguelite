/** What gear is made of. */
export const MATERIALS = ["glass", "lead", "wax", "brass", "thread"] as const
export type Material = (typeof MATERIALS)[number]
