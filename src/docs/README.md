# LifeQuest OS  Architecture Overview

LifeQuest OS is a gamified productivity system built on React, Firebase, and Tailwind CSS. All logic lives inside the `src` folder and is driven by two primary contexts: authentication (`AuthContext`) and game logic (`GameContext`).

## Tech Stack

- **Frontend**: React (Vite), Tailwind CSS
- **State / Logic**: React Context
- **Backend**: Firebase Auth, Firebase Firestore
- **Utilities**: `date-fns` for dates, `react-hot-toast` for feedback

Lucide icons and Framer Motion will be used in the UI layer in later steps (Stats bar, task cards, modals, and transitions).

## Firebase Configuration

File: `src/firebase.js`

- Initializes Firebase using the provided configuration.
- Exports:
  - `db` &rarr; Firestore instance
  - `auth` &rarr; Firebase Auth instance

## Firestore Data Model

All data is scoped by `userId`:

- **Collection `users` (doc id = Firebase `uid`)**
  - `stats`: `{ level, xp, hp, maxHp, gold }`
  - `lastLoginDate`: string `yyyy-MM-dd`
  - `settings`: `{ theme, difficultyMultiplier }`
  - Meta: `createdAt`, `updatedAt` timestamps

- **Subcollection `users/{uid}/tasks`**
  - `title`: string
  - `type`: `habit | daily | todo`
  - `difficulty`: `trivial | easy | medium | hard`
  - `tags`: string[]
  - `completed`: boolean
  - `streak`: number (dailies)
  - `history`: ISO timestamp[]

- **Subcollection `users/{uid}/rewards`**
  - `title`: string
  - `cost`: number
  - `icon`: string (emoji/icon name)

## AuthContext

File: `src/context/AuthContext.jsx`

Responsibilities:

- Wraps the app with `AuthProvider`.
- Listens to Firebase Auth state via `onAuthStateChanged`.
- On first login, creates `users/{uid}` with default values:
  - `stats`: level 1, 0 XP, 50/50 HP, 0 gold
  - `lastLoginDate`: today (`yyyy-MM-dd`)
  - `settings`: `theme: "dark"`, `difficultyMultiplier: 1`
- Normalizes existing user docs so `stats`, `settings`, and `lastLoginDate` are always present.

Exposed API via `useAuth()`:

- `user`: Firebase user object
- `userDoc`: normalized user document from Firestore
- `userLoading`: boolean
- `loginWithGoogle()`: Google OAuth sign-in
- `logout()`: sign out of Firebase

## GameContext

File: `src/context/GameContext.jsx`

Responsibilities:

- Central "game engine" for LifeQuest OS.
- Subscribes in real time to `users/{uid}` stats and settings.
- Runs the **New Day Reset** logic on first load per day.
- Applies rewards, XP, gold, and HP updates when tasks are completed.
- Applies HP damage and handles death.
- Exposes transient state for modals (level up, death, day summary).

### Rewards

XP/Gold rewards per difficulty:

- `trivial`: 5 XP / 1 Gold
- `easy`: 10 XP / 2 Gold
- `medium`: 20 XP / 5 Gold
- `hard`: 40 XP / 10 Gold

Critical hit:

- 5% chance on any reward application.
- Doubles XP and gold for that event.
- Triggers a special `CRITICAL HIT!` toast.

Leveling:

- Threshold formula: `Threshold = Level * 1000`.
- XP carries over across levels.
- On level up, HP is fully restored to `maxHp`.
- `GameContext` exposes `levelUpInfo` so UI can show a Level Up modal.

### Damage and Death

Damage from missed dailies and other negative events:

- Difficulty-based damage values:
  - `trivial`: 2
  - `easy`: 5
  - `medium`: 10
  - `hard`: 15
- On damage, HP is reduced; a toast shows the HP loss.
- If HP `<= 0`:
  - User is considered dead.
  - Level is reduced by 1 (minimum 1).
  - Gold is reset to 0.
  - HP is reset to 50.
  - `deathInfo` is set so a Death modal can be displayed.

### New Day Reset System

On app load for an authenticated user, `GameContext` runs a single per-day check:

1. Load `users/{uid}` and compare `lastLoginDate` to today (`yyyy-MM-dd`).
2. If different:
   - Query `users/{uid}/tasks` where `type == "daily"`.
   - For each daily:
     - If `completed === false`: count as **missed**, apply difficulty-based damage, reset `completed` to `false`, and set `streak` to `0`.
     - If `completed === true`: increment `streak`, reset `completed` to `false`.
   - Apply total damage to user stats and handle possible death.
   - Update `lastLoginDate` to today.
   - Populate `daySummary` with:
     - `totalDamage`
     - `missedDailies`
     - `completedDailies`
     - `died`, `lostLevels`
     - `date`

The UI layer will use `daySummary` to render a **Day Summary Modal**.

### GameContext API

`useGame()` exposes:

- `stats`, `settings`, `gameLoading`
- `daySummary`, `clearDaySummary()`
- `levelUpInfo`, `clearLevelUpInfo()`
- `deathInfo`, `clearDeathInfo()`
- `applyReward(task)` &rarr; awards XP/Gold, updates task history, applies level logic
- `applyDamage(amount, source)` &rarr; applies HP loss, triggers death logic if needed
- `runNewDayCheck()` &rarr; can be invoked manually if needed

## App Shell

- `src/main.jsx` wires React, Tailwind CSS, `AuthProvider`, `GameProvider`, and `react-hot-toast`.
- `src/App.jsx` currently provides:
  - Dark, minimal **login screen** using Google sign-in.
  - Authenticated shell with a header showing basic stats (level, XP, gold).
  - A placeholder main area where Stats bar, Task list, Shop, and Modals will be implemented next.

## Styling

- Global background: `bg-slate-950`
- Card surfaces: `bg-slate-900 border border-slate-800`
- Text: `text-slate-100` / `text-slate-400`
- Accents:
  - Primary: `violet-500`
  - Success: `emerald-500`
  - Danger: `rose-500`
  - Gold: `amber-400`

These match the design guidelines and are used throughout the login and app shell.
