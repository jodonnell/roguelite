# The nine heroes, more beautiful

Nothing is new. Five heroes look better, and all but the bellguard have a pose of their own when they are hurt.

![All nine, before above and now below](../shots/art-heroes/all.jpg)

## What was weak, and what it is now

- **The beekeeper** looked like the angler from afar: a dark face with two yellow eyes under a wide roof. Now she has a warm face
  with a smile, a hat like a beehive, a pale veil and a violet dress. [Picture](../shots/art-heroes/beekeeper.jpg)
- **The grandmother** was pale blue on dark blue. Now a rose scarf goes round her neck and flies behind her, her coat is deeper,
  and her glasses and eyes are larger. [Picture](../shots/art-heroes/grandmother.jpg)
- **The doorward** had blank eyes. Now he looks where he goes, with more light on his face.
  [Picture](../shots/art-heroes/doorward.jpg)
- **The miller** hid his face behind his arm in a fall and when he had won. Now it is free, his smock is shorter so that his clogs
  are seen, and his neckerchief is as green as his cap. [Picture](../shots/art-heroes/miller.jpg)
- **The war horse** also held a leg before its face. Now the face is free, and it prances when it has won.
  [Picture](../shots/art-heroes/warhorse.jpg)
- **Hurt** was one and the same pose for all nine. Now the foxglove is blown back like a flower, the beekeeper cries out, and the
  doorward sits down against his door:

![Hurt, before and now](../shots/art-heroes/hurt.jpg)

## Left alone

The bellguard wasn't touched. The foxglove, the magpie and the angler were good already: only their hurt pose is new.

## What was measured

- Foes stand out as before (`npm run clear fight-2`, ten fights with five heroes): 2.82 now and 2.80 before, 13 and 12 in 100 lost.
  In a wind-up 2.84 and 2.83.
- A fight draws as fast as before (`npm run speed scenes`, a siege). The middle frame takes 3.8 and 4.5 ms now with the beekeeper,
  and 4.1 and 4.7 before. With the grandmother it is 4.4 now and 5.2 before. Slowest frames differ more from run to run than from
  before to now: 57 to 118 ms now, 63 to 77 before, and the 118 came while the VM did other work too.
- No rule was changed: nothing in `src/sim/` is touched, and a blow still holds a hero for as many steps.

## For a person to judge

- On a real TV: I saw them only on pictures and films from a VM, at the size of a TV.
- Whether the beekeeper is still liked. She changed the most.
- `strike-up` merges with this without a clash, as far as it is pushed. The beekeeper has only the shared blow upwards there.
- `rename` wasn't in `main` yet. It merges without a clash too.
