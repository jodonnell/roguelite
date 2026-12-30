import { drawPerson, type HeroLook, INK } from "../look"

export const magpie: HeroLook = {
  trail: "#a9d8ff",
  body(g, paint) {
    drawPerson(g, paint, "#34435e")
    // A hood with a beak, and tail feathers.
    g.moveTo(-36, -76)
      .quadraticCurveTo(-46, -142, 4, -136)
      .quadraticCurveTo(34, -134, 62, -112)
      .quadraticCurveTo(26, -112, 0, -104)
      .quadraticCurveTo(-14, -92, -14, -72)
      .closePath()
      .fill(paint("#22293a"))
      .stroke({ color: paint(INK), width: 5, join: "round" })
    g.poly([-24, -34, -70, -20, -62, -8, -26, -18]).fill(paint("#22293a"))
    g.ellipse(-2, -44, 13, 20).fill(paint("#ffffff"))
  },
  weapon(g, paint) {
    for (const y of [-9, 9]) {
      g.moveTo(8, y)
        .lineTo(58, y - 4)
        .quadraticCurveTo(86, y, 80, y + 20)
        .stroke({ color: paint(INK), width: 13, cap: "round" })
      g.moveTo(8, y)
        .lineTo(58, y - 4)
        .quadraticCurveTo(84, y, 80, y + 18)
        .stroke({ color: paint("#dfe6ec"), width: 6, cap: "round" })
    }
  },
}
