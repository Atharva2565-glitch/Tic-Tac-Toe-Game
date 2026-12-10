# Tic Tac Toe

A polished Tic Tac Toe game in vanilla JavaScript — play against a friend locally, or against an **unbeatable minimax computer opponent**.

![Tic Tac Toe — Player X wins](docs/screenshot.png)

**Live demo:** https://atharva2565-glitch.github.io/Tic-Tac-Toe-Game/

## Features

- **Player vs Player** mode on a shared board
- **Player vs Computer** mode with a minimax AI (alpha–beta pruning):
  the computer takes winning moves, blocks threats, and prefers faster wins
- **Scoreboard** for X, O/AI and draws — persisted in `localStorage`, so your tally and chosen mode survive a refresh
- **Winning line highlighting** and clear status messages (`Player X wins!`, `Computer wins!`, `Draw!`)
- **New Round** and **Reset Scores** controls
- Fully responsive, keyboard-focus styles and ARIA labels on every cell

## How the AI works

The computer uses the **minimax algorithm with alpha–beta pruning**: it
simulates every possible continuation, scores wins for `O` as `10 − depth`
and losses as `depth − 10` (so it wins as fast as possible and delays
losses), and picks the best-scoring move. With perfect play on both
sides the result is always a draw — the computer cannot be beaten.

## Run locally

No build step — open `index.html` in a browser, or serve the folder:

```bash
git clone https://github.com/Atharva2565-glitch/Tic-Tac-Toe-Game.git
cd Tic-Tac-Toe-Game
python -m http.server 8000
# visit http://localhost:8000
```

## Project structure

```
index.html   # page structure (mode toggle, scoreboard, board)
style.css    # dark theme, board and button styles
script.js    # game logic, minimax AI, score persistence
docs/        # screenshot used above
```

## Tech

HTML · CSS · Vanilla JavaScript — no dependencies.

## Author

**Atharva Suryawanshi** — BCA student & developer
Portfolio: https://atharva2565-glitch.github.io/code-with-atharva-portfolio/

## License

MIT — see [LICENSE](LICENSE).
