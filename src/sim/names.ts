/*
 * What the family calls its children. Each name is short enough for the glass
 * that it is written on.
 */

const listOf = (names: string): readonly string[] => names.trim().split(/\s+/)

export const FIRST_NAMES = listOf(`
  Agnes Ambrose Anselm Barnaby Basil Bettina Bramble Briony Burdock Clover
  Cosima Crispin Damson Dorrit Edda Elderberry Ermengarde Fennel Ferdinand
  Figgy Gudrun Hester Hob Hyssop Ignatius Isolde Jocasta Jory Juniper Kester
  Lavinia Leopold Linnet Lovage Marigold Maud Medlar Mortimer Nettle Oda
  Ottilie Osric Parsley Peregrine Perrin Petronella Pim Quill Quince Rowan
  Rupert Sorrel Tansy Teasel Theodora Tobias Umber Ursula Wilf Winifred Wren
  Yarrow Zebedee
`)

export const LAST_NAMES = listOf(`
  Ashwick Bellweather Bristlecombe Butterknife Candlewright Crumbhorn
  Dogear Doormouse Drawbridge Eavesdrop Fiddlestep
  Gatepost Goosewright Halfpenny Hatstand Inkthumb Jugglestone Kettleblack
  Larkspire Loosebutton Marrowby Mossgrave Mumblethorpe Nightingown
  Pagewell Pepperpot Quarto Ruffleshirt Sconce Spoonwarden
  Thistledown Turnspit Underbell Vellum Wobbleton Wickersnap Yesterday
  Candlesnuff
`)
