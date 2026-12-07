# Release notes

## 2026-12-07-2 — live-try release (load sets read "Requires" and "Available" right)

**Not a tester pack.** Live try for the author through the in-game updater (source commit `3c311e0f`, branch
`claude/project-thread-1il0k4`). The README still points testers to 2026-11-27.

Improvements since 2026-12-07:
- A load set is no longer refused when the Mundane shows enough troops: DMA compared what the version requires with
  nothing; it now counts as short only what is required beyond what is available at home, as the Mundane's OK / FAIL does.
