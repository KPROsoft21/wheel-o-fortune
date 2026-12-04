<div align="center">
  <h1><b>Wheel of Fortune</b></h1>
  <p>
    <a href="https://wheel-o-fortune.vercel.app/" target="_blank">
      <img src="https://img.shields.io/badge/demo-live-brightgreen" alt="Live Demo" />
    </a>
    <a href="https://www.loom.com/share/915545b860714c20836bfc25cbdc52de" target="_blank">
      <img src="https://img.shields.io/badge/Demo-Loom-625DF5?logo=loom&logoColor=white" alt="Watch the Loom demo" />
    </a>
    <a href="https://github.com/KPROsoft21/wheel-o-fortune" target="_blank">
      <img src="https://img.shields.io/badge/GitHub-Repo-181717?logo=github" alt="GitHub Repository" />
    </a>
    <a href="https://react.dev/" target="_blank">
      <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react" alt="React 19" />
    </a>
    <a href="https://vite.dev/" target="_blank">
      <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite" alt="Vite 8" />
    </a>
    <a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank">
      <img src="https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?logo=javascript" alt="JavaScript" />
    </a>
  </p>
</div>

A polished browser-based Wheel of Fortune-style game built with React and Vite. This project recreates the core loop of the classic game show with a spinning wheel, player turns, puzzle solving, and a complete bonus-round flow.

---

## Table of contents

- [About](#about)
- [Project demo](#-project-demo)
- [Tech stack](#tech-stack)
- [Features](#features)
- [Requirements](#requirements)
- [Installation](#installation)
  - [Clone](#clone)
  - [Install dependencies](#install-dependencies)
- [Run the app](#run-the-app)
- [Project structure](#project-structure)
- [Controls](#controls)
- [Contributors](#contributors)
- [Contributing](#contributing)
- [License](#license)

---

## About

Wheel of Fortune is a front-end game prototype inspired by the classic television game show. It includes a menu screen, rotating prize wheel, clue categories, three-player turn-taking, letter guessing, toss-ups, regular rounds, and a final bonus round.

The project is intentionally compact, readable, and easy to extend, making it a strong starting point for learning game-state logic and front-end UI patterns in React.

## Tech stack

- Language: JavaScript
- Frontend library: React 19
- Build tooling: Vite 8
- Styling: CSS3
- Linting: Oxlint
- Platform: Web browser

### Language composition

- JavaScript: 75.1%
- CSS: 24.6%
- HTML: 0.3%

## Features

- Procedural 24-wedge Canvas wheel with a full-screen roll-in stage, flapper clicks, motion blur, and synthesized sound
- Distinct shuffled cash amounts and wedge positions in each regular round; six hidden bonus prizes selected from a prize pool each game
- BANKRUPT, LOSE A TURN, FREE PLAY, WILD CARD, $1000 GIFT, and MILLION DOLLAR spaces
- Three-player gameplay with separate round totals and bank totals
- Puzzle board that reveals correctly guessed letters
- Vowel-buying system when a player has enough round money
- Opening Toss-Up, four regular rounds, and a three-puzzle Triple Toss-Up
- Player buzz-ins with an eight-second answer window and individual tile reveals
- $1,000 opening prize, $2,000 per Triple Toss-Up, and a $4,000 sweep bonus
- Tied-leader Toss-Up after Round 4, followed by a Bonus Round with a hidden wheel prize
- Bonus category choice, RSTLNE plus four selected letters, and a ten-second solve timer
- Bonus prize awarded only for a correct solve; final Bank totals and Play Again at the end
- Randomized puzzle rotation across multiple rounds
- Full solve input for guessing the final answer
- Responsive layout for desktop and smaller screens
- Clean game-state flow and replay logic

## Requirements

- Node.js 20.19+ or newer LTS recommended
- npm 10+

## Installation

### Clone

```bash
git clone https://github.com/KPROsoft21/wheel-o-fortune.git
cd wheel-o-fortune
```

### Install dependencies

```bash
npm install
```

## Run the app

Start the local development server:

```bash
npm run dev
```

To produce a production build:

```bash
npm run build
```

To preview the built app locally:

```bash
npm run preview
```

To run lint checks:

```bash
npm run lint
```

To run the game-flow and wheel tests:

```bash
npm test
```

## Project structure

```text
wheel-o-fortune/
├── public/                     Static assets and public files
├── src/
│   ├── App.jsx                 App-level screen flow
│   ├── Game.jsx                Core gameplay logic and UI
│   ├── WheelCanvas.jsx         Procedural 24-wedge Canvas drawing
│   ├── RollingWheelStage.jsx   Roll-in spin and result sequence
│   ├── wheelPhysics.js         Pointer and peg collision math
│   ├── soundEngine.js          Web Audio effects
│   ├── BonusRound.jsx          Bonus category, wheel, letters, and timer
│   ├── tossup.jsx              Toss-Up buzzers and tile reveals
│   ├── PuzzleBoard.jsx         Shared puzzle board
│   ├── gameData.js             Puzzle banks and board helpers
│   ├── Game.test.jsx           Game flow integration tests
│   ├── Game.css                Game styling and responsive layout
│   ├── Menu.css                Intro menu styling
│   ├── menu.jsx                Start menu component
│   ├── MockAd.jsx              Placeholder ad component
│   ├── index.css               Global styles
│   ├── main.jsx                React entry point
│   └── assets/
│       └── menu-wheel.svg      SVG asset for the menu
├── .gitignore                  Ignore rules
├── index.html                  HTML entry point
├── package.json                Project metadata and scripts
├── package-lock.json           Lock file
├── vite.config.js              Vite configuration
├── README.md                   Project documentation
└── public/                     Additional public assets
```

## Controls

Three players share the same screen. The gameplay flow is:

1. Buzz in during the opening Toss-Up. A correct answer earns $1,000 in Bank and the first turn in Round 1.
2. In each regular round, spin to choose a consonant or buy a vowel with at least $250 in the round total. The letter choices appear after spinning or choosing Buy a Vowel. Enter a full answer at any point if you know the puzzle.
3. Play Rounds 1–3, then three Triple Toss-Up puzzles worth $2,000 each. Solving all three adds $4,000. The third puzzle's winner starts Round 4.
4. After Round 4, the highest Bank advances. A tie for first triggers $1,000 Toss-Ups limited to the tied players until someone wins.
5. In the Bonus Round, choose a category, spin the hidden-prize wheel, then pick three consonants and one vowel after R, S, T, L, N, and E appear. Guess as often as needed during the 10-second timer.
6. Review final winnings and select Play Again to start a new game.

The special wedges have these game effects: BANKRUPT clears the current round total; LOSE A TURN passes play; FREE PLAY permits a free vowel or a $500 consonant guess and preserves the turn on a loss; WILD CARD adds a bonus letter choice; GIFT awards $1,000; and MILLION gives one chance to win a million-dollar prize.

## Contributors

This project was developed with contributions from:

- [KPROsoft21](https://github.com/KPROsoft21)
- [Gabriel-Robinson](https://github.com/Gabriel-Robinson)
- [Munozd4](https://github.com/Munozd4)

## Contributing

Contributions are welcome. If you want to improve the game, please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run `npm run lint` and `npm run build`
5. Open a pull request with a clear description of your update

## License

This repository does not currently include a license file. If you plan to reuse, distribute, or publish this project publicly, confirm the licensing status with the project owner before doing so.



<div align="center">

# Project Demo

Click the preview below to watch the walkthrough on Loom.

<a href="https://www.loom.com/share/915545b860714c20836bfc25cbdc52de" target="_blank">
  <img src="https://cdn.loom.com/sessions/thumbnails/915545b860714c20836bfc25cbdc52de-with-play.gif" alt="Watch the Wheel of Fortune project demo on Loom" width="720" />
</a>

[![Watch the walkthrough: How Our Wheel of Fortune Game Works](https://cdn.loom.com/sessions/thumbnails/915545b860714c20836bfc25cbdc52de-80070b7fb07a9691.gif)](https://www.loom.com/share/915545b860714c20836bfc25cbdc52de)

</div>


---

<div align="center">
  <p><a href="https://trello.com/invite/b/6ac3ddf07c5af9ea3668665c/ATTIdb8f408b0a4b30743dd8cd50c532bf58E6161D6C/team-lebron">Trello Link</a></p>
  <p><em>Built with React, Vite, and a classic Wheel of Fortune-inspired game loop.</em></p>
</div>
