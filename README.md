# Habit Tracker

A small habit-tracking app built with Expo + React Native, designed around a deliberate
app-design framework rather than a plain CRUD list:

- **Core function** — create habits and track them daily.
- **Core loop** — log progress → get an immediate reward: haptic feedback, an animated
  burst, and a chime, scaled up when you fully complete a day's target.
- **Habit variety** — two kinds of habit: a once-a-day check-off, and a volume-based
  habit you log multiple times a day (e.g. "drink water x4").
- **Accessory feature** — challenges: commit a habit to a 3/7/14-day run and see your
  consistency laid out day by day, with a recap once it ends.
- **Surface area** — 7 screens total: Today, Habits, and Challenges tabs, plus
  onboarding, an add/edit habit modal, a habit detail view, and settings.
- **Retention hook** — a once-a-day local reminder notification, configurable in Settings.

## Getting started

```bash
npm install
npm start          # scan the QR with Expo Go, or press i / a / w
npm run ios        # start and open in the iOS simulator
npm run android    # start and open in the Android emulator
npm run web        # start and open in the browser
```

> On some machines `npm`/`npx` can fail with an `EACCES` cache error — prefix the
> command with `npm_config_cache=/tmp/npm-cache-workaround` if that happens.

## Tech stack

- [Expo](https://expo.dev) SDK 57 + React Native, with [expo-router](https://docs.expo.dev/router/introduction/) for file-based routing
- `expo-haptics`, `expo-audio`, and `expo-notifications` power the core loop and the retention hook
- `react-native-reanimated` drives the reward burst animation
- Local persistence via `@react-native-async-storage/async-storage` — no backend

## Project structure

See [CLAUDE.md](CLAUDE.md) for a full architecture walkthrough (screens, state
management, and the domain model behind habits and challenges).

## Testing

There is no test suite configured in this project.
