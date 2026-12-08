# Release notes

## 2026-12-08-4 — live-try release (tester's defects fixed, loot spots learn request words)

**Not a tester pack.** Live try for the author through the in-game updater (source commit `10fde57a`, branch
`claude/project-thread-1il0k4`). The README still points testers to 2026-11-27.

Improvements since 2026-12-08-3:
- The troop check now also covers versions with one load and one attack, so they no longer start short.
- The star item and START also wait until every general of a later Mundane is known, at home and free.
- A transport part that was declined is not asked again until the reason has changed.
- Analyse names the top-up ("topped up: <general> +n <unit>") and lists "place" among a turn's purposes.
- Loot spots learn the words guild members use to ask for a spot, by themselves (adds "sure" to the defaults).
