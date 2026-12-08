# Habit Tracker

A habit-tracking app for iOS, Android and the web, built with **Expo + React Native + TypeScript**.

Most habit apps are a CRUD list with checkboxes. This one starts from a product question: *what
makes someone open the app again tomorrow?* Every feature below answers part of that question.

<!-- Add 3 screenshots or a short GIF here: Today tab, reward burst, challenge recap -->

## Product design

| Layer | Implementation |
|---|---|
| **Core function** | Create habits and track them daily |
| **Core loop** | Log progress → immediate reward: a haptic, an animated burst and a chime, stronger when the day's target is fully met |
| **Habit variety** | *Check* habits (once a day) and *volume* habits logged several times a day (e.g. "drink water × 4") |
| **Accessory feature** | Challenges: commit a habit to a 3-, 7- or 14-day run, see each day's result, get a recap at the end |
| **Retention hook** | One configurable daily reminder notification |

The app has 7 screens: the Today, Habits and Challenges tabs, plus onboarding, an add/edit habit
modal, a habit detail view and settings.

## Engineering decisions

- **Shared state in Context providers, not per-screen hooks.** The modals stay mounted next to
  the tabs, so state kept in each screen's own hook would get out of sync between them.
  `HabitsProvider`, `ChallengesProvider` and `RewardProvider` each hold one shared instance that
  every screen reads and writes.
- **Derived data, not duplicated data.** A challenge only stores
  `{ habitId, lengthDays, startDate }`. Its progress is calculated from the habit's log, so the
  two can never disagree.
- **Versioned local storage with migration.** Data is stored in AsyncStorage under versioned keys
  (`habits-v2`). Data saved by older versions (`habits-v1`) is migrated automatically the first
  time it's read.
- **Timezone-safe dates.** Day keys (`YYYY-MM-DD`) are parsed as local dates. Using
  `new Date(str)` would parse them as UTC and put entries on the wrong day for users west of UTC.
- **Platform-specific files** (`*.web.tsx`) where native and web behave differently.

A detailed walkthrough of the architecture is in [CLAUDE.md](CLAUDE.md). The project is set up for
AI-assisted development with coding agents.

## Tech stack

- [Expo](https://expo.dev) SDK 57, React Native 0.86, React 19, TypeScript
- `expo-router` for file-based navigation
- `react-native-reanimated` for the reward animation
- `expo-haptics`, `expo-audio` and `expo-notifications` for the core loop and the daily reminder
- AsyncStorage for local, offline-first storage with no back end

## Run it

```bash
npm install
npm start          # scan the QR code with Expo Go, or press i / a / w
npm run ios        # iOS simulator
npm run android    # Android emulator
npm run web        # browser
```

## Roadmap

- [ ] Unit tests for the pure domain helpers (`getStreak`, `challengeStatus`, migration)
- [ ] CI: typecheck, lint and tests on every PR
- [ ] Web demo on Expo Hosting / Netlify, linked here
