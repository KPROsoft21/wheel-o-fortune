# Local change notes

These notes describe the recent game and start-screen changes in plain English.

- The game uses a dark green felt background with gold and cream accents.
- The start screen has a gold frame around the title and spinning wheel. The title is white with a thin black outline, and the Start button sits in the wheel's center.
- The start-screen wheel uses the same slice colors as the game wheel. It has no numbers or words on it.
- The puzzle board has a gold frame and a rounded black backing. The black backing follows the board's stepped shape.
- The puzzle board always has four rows of tiles: 12, 14, 14, and 12. Unused tiles stay green. Tiles for the puzzle's letters turn white, and correctly guessed letters appear in black.
- Puzzle words stay together when they are placed on the board. The current eight puzzles all fit.
- The board and page spacing were adjusted so the letter choices sit higher on shorter desktop screens.
- Each game picks three different puzzles at random. Play Again picks a new set.
- `box.png` and `tiles.png` are visual references. The app draws the frames and tiles with CSS instead of showing those images.

The black backing is made from two overlapping rounded shapes in `src/Game.css`. Its measurements are tied to the 12–14–14–12 tile layout, so they should be checked if the row sizes change.
