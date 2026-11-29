# A School, A Wedding — news-image-20261128

[![make.fun · news-image-20261128](https://make.fun/badge/news-image-20261128.svg)](https://make.fun/bounty/news-image-20261128?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
[![rank](https://make.fun/badge/news-image-20261128/yusfiyan/news-image-20261128/rank.svg)](https://make.fun/bounty/news-image-20261128/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
[![reward](https://make.fun/badge/news-image-20261128/yusfiyan/news-image-20261128/reward.svg)](https://make.fun/bounty/news-image-20261128?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)

A front page for Saturday 28 November 2026, drawn entirely from code by
`main.ts` (Node 22, standard library only). Six stories, checked against
live reporting on the day:

1. **Kunar, Afghanistan** — school blast kills 10, hurts 110
2. **Myanmar** — airstrikes kill dozens, 20 dead at a wedding
3. **Ukraine** — Russia claims 1,246 drones downed in one night
4. **Riyadh** — Houthi cruise missile intercepted
5. **Taiwan** — local elections and nuclear vote under Chinese pressure
6. **USA** — Black Friday online sales hit a record $13.1 billion

Run it:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

It writes `entry.png` (1024×1024, under 1 MiB) to the output directory.
Run it twice and the two files are byte for byte the same.
