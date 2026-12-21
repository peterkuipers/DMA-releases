# DMA 2026-12-20-2 — tester pack (fix release)

Improvements since 2026-12-20:

**Skilling**
- DMA checks your skill books before it opens a skill window. It opens a specialist only when the books for his next level are in stock.
- One window per specialist: DMA adds every level your books pay for in one go and applies once, instead of one window per point.
- No skill window while you play. DMA waits until you have not used mouse or keyboard in the game for 60 seconds ("Not while I play" on the SPEC page).
- A skill point the game turned down is not asked again every 5 minutes. DMA waits 60 minutes, or less if the books or the tree change ("After a decline" on the SPEC page).

**Unskilled specialists**
- For explorers, geologists and generals you choose whether DMA may use a specialist that is not skilled yet: for all specialists, per kind, per type, or per specialist (SPEC page, "Use unskilled").
- A specialist you set to "do not skill" is always used, so you can keep, for example, one Medical General unskilled on purpose.
- A held-back explorer is not sent, and an adventure run that names a held-back general is not started; the console says which one and why.

**Mail**
- DMA opens the in-game inbox far less often: explorer returns are bundled, at most one round per 30 minutes (setting on the MAIL page).
