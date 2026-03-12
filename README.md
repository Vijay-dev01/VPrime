# VPrime – Productivity & Habit Tracker

React Native (Expo) app for daily habits, tasks, and goals with calendar-style tracking, progress %, streaks, and analytics. Data syncs via Supabase.

## Setup

1. **Clone and install**
   ```bash
   npm install
   ```

2. **Supabase**
   - Create a project at [supabase.com](https://supabase.com).
   - In Dashboard → SQL Editor, run the contents of `supabase/migrations/001_schema.sql`.
   - In Dashboard → Settings → API: copy Project URL and anon public key.

3. **Env**
   - Copy `.env.example` to `.env` (or set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` in your environment).
   - Fill in your Supabase URL and anon key.

4. **Run**
   ```bash
   npx expo start
   ```
   Then press `w` for web, or scan with Expo Go for device.

## Features

- **Today**: Daily progress donut, week chart, today’s habits (checkboxes), today’s tasks.
- **Calendar**: Week/month grid of habits × days with checkboxes; daily Progress / Done / Not done.
- **Analysis**: Completed habits count, progress %, Goal vs Actual table, weekly bar chart, streaks per habit.
- **Settings**: Profile, sign out, habits CRUD, emoji, monthly goal per habit, reminder time (HH:mm) with local notifications.

## Tech

- Expo SDK 55, Expo Router (tabs), Supabase (Auth + Postgres + RLS), Zustand, react-native-gifted-charts, react-native-svg, expo-notifications.
