# DMA 2026-12-09-7 (live try)

Improvements:
- Pressing Run for an adventure whose own instance is already open takes that adventure up: no star item, no new start. The game decides which turn is next; generals already on the adventure are not loaded or sent again.
- A turn that has not freed its sector is finished first (from 2026-12-09-6), also on an adventure taken up this way.
- Tip: press Run with the adventure in view.
