# Offline Chess Puzzles Mobile

A phone-friendly web app for solving chess puzzles offline. 14,185 puzzles, ratings 800 to 2800.

## Credits
- Based on the idea of [offline-chess-puzzles](https://github.com/brianch/offline-chess-puzzles) by brianch (MIT, see `LICENSE`)
- Puzzles: [Lichess puzzle database](https://database.lichess.org/#puzzles) (CC0), subset taken from [minchopm/chess-trainer](https://github.com/minchopm/chess-trainer)
- "cburnett" pieces by Colin M.L. Burnett, CC BY-SA 3.0 (see `pieces/license.txt`)
- [chess.js](https://github.com/jhlywa/chess.js) by Jeff Hlywa (BSD-2-Clause, see `chess.js.LICENSE`)
- "California" pieces by Jerry S. and "Staunty" pieces by sadsnake1, both CC BY-NC-SA 4.0 (non-commercial use only)
- Move sounds from the original offline-chess-puzzles repository
- Full game history and player names are loaded from the Lichess API when online
- [Stockfish.js](https://github.com/nmrugg/stockfish.js) 19.0.1 engine, GPL-3.0 (see `engine/Copying.txt`). Because the app includes it, share the project under GPL-3.0 terms.

## Features
- Works offline once installed, with a puzzle rating and difficulty and theme filters
- Analyze game mode after each puzzle, with multiple variations and a pausable Stockfish evaluation bar
- Board, piece and site themes, sounds, and your own background picture
- Full games you load or save are kept in IndexedDB for offline replay
