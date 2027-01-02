# Nine heroes, more even

All nine were measured with the bot that plays like a player we watched: 66 fights each at the eleven bosses, and 60 rooms each over the five areas. "Lives" is how often the hero would have fallen, so less is easier. Only bots have played this yet.

- **Angler:** coming up under somebody always puts something on the boat, also if that one is heavy or guards itself.
- **Miller:** his full smash is ready a third sooner, and tires him no more than a push.
- **Grandmother:** the whole front half of her rapier is its sharp tip, and her strike back hits half as hard again.
- **Beekeeper:** her bees only sting while she is near. Before, a dab of honey had them go on however far off she was.

![Coming up behind a boss, before and now: a pike lies on the boat](../shots/heroes-even/angler-under.jpg)
![A hit with the middle of the rapier, before and now: 4, and 12](../shots/heroes-even/granny-tip.jpg)

| before → now | boss: seconds | lives     | won with one life | room: seconds | lives       | cleared in 45 s |
| ------------ | ------------- | --------- | ----------------- | ------------- | ----------- | --------------- |
| Bellguard    | 116           | 4.4       | 3%                | 29.7          | 0.47        | 67%             |
| Miller       | 112 → 97      | 4.2 → 3.6 | 0% → 0%           | 29.7 → 27.5   | 0.54 → 0.45 | 80% → 85%       |
| Angler       | 107 → 100     | 2.6 → 2.3 | 18% → 15%         | 30.3 → 29.6   | 0.32 → 0.19 | 58% → 67%       |
| Grandmother  | 100 → 93      | 4.6 → 4.5 | 3% → 5%           | 28.7 → 26.1   | 0.62 → 0.64 | 78% → 87%       |
| Doorward     | 97            | 2.9       | 6%                | 26.2          | 0.34        | 85%             |
| Beekeeper    | 83 → 94       | 3.3 → 3.2 | 8% → 9%           | 22.9 → 22.6   | 0.30 → 0.33 | 87% → 88%       |
| Magpie       | 82            | 4.4       | 5%                | 24.2          | 0.63        | 90%             |
| War Horse    | 65            | 2.9       | 15%               | 25.4          | 0.48        | 88%             |
| Foxglove     | 55            | 2.9       | 12%               | 28.5          | 0.62        | 63%             |

**Standing far off** for a minute, striking and never dodging, took a quarter of a boss with the bees, and now takes 9%. The Angler gets 17% that way, and Foxglove 19%, but she would fall six times meanwhile. The others get 5 to 16%.

**What is still uneven**

- **The War Horse beats the Insomniarch in 11 to 17 seconds, mostly unhurt.** He bends down to listen, it gallops into his ear, and he lies open again and again. Others need 30 to 90. I left it: a player found this hero super hard, and the bot gallops better than a person does at first.
- **Hands that only strike, and never dodge, win too often in three places:** the Angler at the long roofs (9 of 16), the Doorward at the top drawer (9 of 16) and the War Horse at the Notarantula (14 of 24). It was so before me, and is as much about those bosses. I had the Angler throw harder at first, and took it back, as it made this worse.
- **The Grandmother is quicker, but falls as often as before.** A wholly safe step helped her, but made the Swallow Ribbon useless, so I took it back. Stepping again after a hit with the tip helped too little to keep.
- **The Bellguard is the slowest at bosses.** His feel is approved, so more damage for him is yours to decide.
- **Foxglove is the fastest at bosses, and among the weakest in rooms.** Mending one would worsen the other.

**How sure this is.** Both columns are the game as it was when I began, with and without these changes. Once merged with the newest game, 33 fights each gave the same picture: Miller 89 seconds, Grandmother 84, Beekeeper 91. Foes that do less harm aren't in yet. Wins swing by 10 points or so; seconds and lives are steadier. Whether the Miller's sooner smash still feels heavy, only a person can tell.

The judge now starts its clock at the first blow too, as it had missed the start of that one fight. To measure again: `npm run judge player heroes`, and `npm run halls 4 player`, which now has a table for each hero.
