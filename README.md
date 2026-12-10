# Tic Tac Toe — Reimagined

Classic Tic Tac Toe, vs a friend, vs a minimax AI at three difficulty levels, and **Ultimate Tic Tac Toe** — a 3×3-of-3×3 meta game. One polished, accessible, dependency-free web app.

![Classic mode — Player X wins with the winning row highlighted](docs/screenshot.png)

**Live demo:** https://atharva2565-glitch.github.io/Tic-Tac-Toe-Game/

## Game Modes

### Classic · 2P
Two players share the board. First to complete a row, column or diagonal wins.

### Classic · vs AI
You play **X** against the computer (**O**), with three difficulty levels:

| Level | Computer behaviour |
|---|---|
| **Easy** | Mostly random moves — great for learning |
| **Medium** | Win-if-possible / block-if-needed heuristics, with occasional mistakes |
| **Impossible** | Full minimax with alpha–beta pruning — it cannot be beaten, only drawn |

Difficulty and mode persist between visits (localStorage).

### Ultimate · 2P
The meta-game: a 3×3 grid of mini Tic-Tac-Toe boards.
- Your move's **cell position** sends your opponent to the matching mini-board
- Win a mini-board to claim it on the meta-board
- First to claim a meta-row/column/diagonal wins; if that target board is already decided/full, the next player may play **anywhere**
- Drawn mini-boards (full, no winner) block meta lines

![Ultimate Tic Tac Toe mid-game](docs/screenshot-ultimate.png)

## Features

- **Persistent scoreboard** (X / O / Draw) and mode — survives refresh via `localStorage`
- **Winning-line highlight**, status announcements, and a confetti burst on wins
- **Playable by everyone**: full keyboard play (Tab to a cell, arrow keys to move, `1–9` quick-move in Classic), descriptive ARIA labels, `aria-live` status updates, large touch targets, and `prefers-reduced-motion` support
- Responsive dark UI that fits any screen

## How the AI works

The computer uses **minimax with alpha–beta pruning** and depth-scored
outcomes (`10 − depth` for a computer win) so it wins as fast as possible
and delays unavoidable losses. Medium/Easy read the same board with
win/block heuristics plus a deliberate mistake chance.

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
index.html   # modes, scoreboard, boards
style.css    # dark theme, boards, animations, reduced-motion support
script.js    # classic + ultimate logic, minimax AI, persistence, confetti
docs/        # screenshots used above
```

## Tech

HTML · CSS · Vanilla JavaScript — no dependencies.

## Author

**Atharva Suryawanshi** — BCA student & developer
Portfolio: https://atharva2565-glitch.github.io/code-with-atharva-portfolio/

## License

MIT — see [LICENSE](LICENSE).
