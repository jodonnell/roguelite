import { titleIn } from "@/src/draw/pages/titles/asked"

const asked = (address: string) => titleIn(new URLSearchParams(address))

describe("the titles to choose from", () => {
  it("leave the title as it is unless one of them is asked for", () => {
    for (const address of ["", "?debug", "?title=1", "?debug&title=9"]) {
      expect(asked(address)).toBe("title")
    }
  })

  it("are each a picture of its own", () => {
    const pictures = ["1", "2", "3"].map((one) => asked(`?debug&title=${one}`))
    expect(new Set([...pictures, "title"]).size).toBe(4)
  })
})
