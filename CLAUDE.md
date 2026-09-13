# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm start          # start Metro dev server (scan QR with Expo Go, or press i/a/w)
npm run ios        # start and open in iOS simulator
npm run android    # start and open in Android emulator
npm run web        # start and open in the browser
npm run lint       # expo lint (ESLint)
npm run reset-project   # moves src/ to app-example/ and scaffolds a blank src/app
```

There is no test suite configured in this project.

On this machine, `npm`/`npx` can fail with an `EACCES` cache error; prefix the command with `npm_config_cache=/tmp/npm-cache-workaround` as a workaround if that happens.

## Architecture

This is an Expo (SDK 57) + React Native app using **expo-router** for file-based routing. Expo Router auto-detects `src/app` as the routes root (instead of the default `app/`), so all screens live under [src/app](src/app), not at the repo root.

The app is built around a deliberate app-design framework: a **core function** (create and track habits), a **core loop** (log progress → reward — animation, haptic, chime), an **accessory feature** (multi-day challenges), a 7-screen surface area, and a **retention hook** (a daily local reminder notification).

- [src/app/_layout.tsx](src/app/_layout.tsx) — root `Stack`; wraps the app in `ThemeProvider`, `HabitsProvider`, `ChallengesProvider`, and `RewardProvider`; redirects to `/onboarding` on first run.
- [src/app/(tabs)/_layout.tsx](src/app/(tabs)/_layout.tsx) — renders `AppTabs` (the 3-tab native tab bar: Today, Habits, Challenges).
- [src/app/(tabs)/index.tsx](src/app/(tabs)/index.tsx) — "Today" tab: the daily habit checklist and the core loop's entry point.
- [src/app/(tabs)/habits.tsx](src/app/(tabs)/habits.tsx) — "Habits" tab: add/edit/remove habits, link to Settings.
- [src/app/(tabs)/challenges.tsx](src/app/(tabs)/challenges.tsx) — "Challenges" tab: start/track a multi-day challenge on a habit.
- [src/app/onboarding.tsx](src/app/onboarding.tsx) — first-run flow: create a habit, optionally start a 3-day challenge, opt into reminders.
- [src/app/habit-form.tsx](src/app/habit-form.tsx) — modal for adding or editing a habit (`?id=` param selects edit mode).
- [src/app/habit/[id].tsx](src/app/habit/[id].tsx) — habit detail: streak stats, 7-day history bars, linked challenge progress.
- [src/app/settings.tsx](src/app/settings.tsx) — daily reminder toggle and time.

**Path aliases** (see [tsconfig.json](tsconfig.json)): `@/*` → `src/*`, `@/assets/*` → `assets/*`.

### Platform-specific files

Several modules have a native version and a `.web.ts`/`.web.tsx` override that Metro picks automatically based on platform — read both when touching these areas:

- [src/components/app-tabs.tsx](src/components/app-tabs.tsx) (native `NativeTabs`) vs [src/components/app-tabs.web.tsx](src/components/app-tabs.web.tsx) (custom tab bar built on `expo-router/ui`, since `NativeTabs` has no web equivalent).
- [src/hooks/use-color-scheme.ts](src/hooks/use-color-scheme.ts) vs [src/hooks/use-color-scheme.web.ts](src/hooks/use-color-scheme.web.ts).
- [src/components/animated-icon.tsx](src/components/animated-icon.tsx) vs [src/components/animated-icon.web.tsx](src/components/animated-icon.web.tsx) (splash/hero animation).

### Theming

[src/constants/theme.ts](src/constants/theme.ts) defines the `Colors` (light/dark), `Fonts`, and `Spacing` tokens. [src/hooks/use-theme.ts](src/hooks/use-theme.ts) resolves the active color scheme to a `Colors` entry. [ThemedText](src/components/themed-text.tsx) and [ThemedView](src/components/themed-view.tsx) are the standard building blocks — prefer them over raw `Text`/`View` so components stay theme-aware.

### Habit tracker feature

Domain state lives in two Context providers (mounted in [src/app/_layout.tsx](src/app/_layout.tsx)), not in per-screen hooks — screens navigate to/from modals (`habit-form`, `habit/[id]`, `settings`) that stay mounted alongside the tabs, so a plain hook-per-screen would desync; the Context is the single shared instance every screen reads and writes.

- [src/contexts/habits-context.tsx](src/contexts/habits-context.tsx) — `HabitsProvider` + `useHabits()`. A `Habit` is `{ id, name, emoji, kind, targetCount, unit?, progress, challengeId?, createdAt }`, persisted via AsyncStorage under `habits-v2`. `kind` is `'check'` (once/day, `targetCount: 1`) or `'volume'` (log N times/day). A day counts as done when `progress[date] >= targetCount` — see `isDoneOn`/`getStreak` in [src/hooks/use-habits.ts](src/hooks/use-habits.ts) (pure types/helpers/migration live there; the stateful provider lives in the context file). Legacy `habits-v1` data (`completedDates: string[]`) is migrated on first read into `kind: 'check'` habits.
- [src/contexts/challenges-context.tsx](src/contexts/challenges-context.tsx) — `ChallengesProvider` + `useChallenges()`. A `Challenge` (`challenges-v1`) is just `{ id, habitId, lengthDays, startDate }`; per-day completion is derived from the linked habit's `progress`, not duplicated. Pure helpers (`challengeDayKeys`, `challengeStatus`, `recentHistory`) live in [src/hooks/use-challenges.ts](src/hooks/use-challenges.ts). Date keys (`YYYY-MM-DD`) must be parsed with `parseDateKey()` from `use-habits.ts`, not `new Date(str)` — the latter parses as UTC and drifts a day off local-time `todayKey()` in timezones behind UTC.
- [src/contexts/reward-context.tsx](src/contexts/reward-context.tsx) — `RewardProvider` + `useReward().celebrate('tap' | 'complete')`, the core loop's payoff: haptic (`expo-haptics`) + an animated burst overlay (Reanimated) + a chime (`expo-audio`, `assets/sounds/chime.wav`) on `'complete'`; a lighter haptic-only pulse on `'tap'` (a volume-habit log that didn't finish the day's target).
- [src/hooks/use-reminders.ts](src/hooks/use-reminders.ts) — plain hook (not Context; only one screen reads it at a time) wrapping `expo-notifications` for the once-daily retention-hook reminder (`reminder-settings-v1`).
- [src/components/habit-row.tsx](src/components/habit-row.tsx) is the shared row UI used by the Today and Habits screens; it renders a checkbox for `'check'` habits or a `{count}/{target}` tap-to-log pill for `'volume'` habits, and calls `useReward().celebrate()` on every log.

### Config notes

- `app.json` enables `typedRoutes` and `reactCompiler` experiments, and registers the `expo-audio` config plugin (added by `expo install`).
- `main` in package.json is `expo-router/entry` (not a hand-written entry file).
