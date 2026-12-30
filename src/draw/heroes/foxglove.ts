import { drawPerson, type HeroLook, INK } from "../look"

export const foxglove: HeroLook = {
  trail: "#d6f59a",
  body(g, paint) {
    drawPerson(g, paint, "#6b4d9a")
    // A flower for a hat, hanging over.
    g.moveTo(-46, -104)
      .quadraticCurveTo(-24, -118, -14, -150)
      .quadraticCurveTo(-30, -176, -54, -162)
      .quadraticCurveTo(-10, -190, 14, -150)
      .quadraticCurveTo(24, -118, 50, -104)
      .quadraticCurveTo(2, -88, -46, -104)
      .fill(paint("#c667a8"))
      .stroke({ color: paint(INK), width: 5, join: "round" })
  },
  weapon(g, paint) {
    g.roundRect(-34, -5, 124, 10, 5)
      .fill(paint("#80603f"))
      .stroke({ color: paint(INK), width: 4 })
    g.circle(104, 0, 19)
      .fill(paint("#e6ff9c"))
      .stroke({ color: paint(INK), width: 4 })
  },
}
