# LifeQuest OS  Changelog

## [0.1.0] - 2025-12-14

### Added

- Initialized Firebase in `src/firebase.js` with the provided configuration.
- Implemented `AuthContext`:
  - Google authentication via Firebase Auth.
  - Automatic creation and normalization of `users/{uid}` documents.
- Implemented `GameContext`:
  - XP/Gold reward system by difficulty.
  - Level-up logic using `Threshold = Level * 1000` and HP restoration.
  - Critical hit mechanic with a 5% chance to double rewards.
  - Damage and death handling (HP loss, level penalty, gold reset, HP reset).
  - New Day Reset system for dailies with Firestore batch updates.
- Created React entry and shell:
  - `main.jsx` with `AuthProvider`, `GameProvider`, and `react-hot-toast`.
  - `App.jsx` with a dark-themed login screen and authenticated shell.
- Added Tailwind base styles in `index.css` with dark background and selection styling.
- Added documentation in `src/docs/README.md` describing architecture, data model, and game mechanics.
