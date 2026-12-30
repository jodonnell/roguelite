import { drawPerson, type HeroLook, INK } from "../look"

export const grandmother: HeroLook = {
  trail: "#ffc4d4",
  body(g, paint) {
    drawPerson(g, paint, "#3f7a72")
    // A shawl, a bun, and glasses.
    g.poly([-32, -72, 28, -72, 34, -44, 2, -56, -38, -40])
      .fill(paint("#d98a9c"))
      .stroke({ color: paint(INK), width: 4, join: "round" })
    g.moveTo(-32, -92)
      .quadraticCurveTo(-32, -134, 4, -132)
      .quadraticCurveTo(30, -130, 34, -106)
      .quadraticCurveTo(0, -112, -32, -92)
      .fill(paint("#e4e4ec"))
      .stroke({ color: paint(INK), width: 5 })
    g.circle(-14, -138, 16)
      .fill(paint("#e4e4ec"))
      .stroke({ color: paint(INK), width: 5 })
    for (const x of [8, 28]) {
      g.circle(x, -90, 10).stroke({ color: paint("#a8742c"), width: 3 })
    }
  },
  weapon(g, paint) {
    g.poly([12, -5, 206, 0, 12, 5])
      .fill(paint("#eef2f5"))
      .stroke({ color: paint(INK), width: 3, join: "round" })
    g.circle(10, 0, 14)
      .fill(paint("#d1a24a"))
      .stroke({ color: paint(INK), width: 4 })
  },
}
