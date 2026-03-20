# GreenList

A React Native shopping list app built with Expo SDK 54. Create, organize, and share lists with categories, favorites, and collaboration features.

## Screenshots

<!-- Add screenshots here -->

## Tech Stack

- **Expo SDK 54** — managed workflow
- **React Native 0.77** — cross-platform UI
- **React Navigation 6** — native stack + bottom tabs
- **TypeScript** — type safety
- **lucide-react-native** — icons
- **Firebase Auth + Firestore** — authentication and backend data

## Project Structure

```
├── App.tsx                          # Root component (providers + navigator)
├── index.js                         # Expo entry point
├── app.json                         # Expo configuration
├── src/
│   ├── context/
│   │   ├── AuthContext.tsx           # Authentication (mock — swap in Firebase/Supabase)
│   │   └── ListsContext.tsx          # List state management (local — swap in backend)
│   ├── navigation/
│   │   └── AppNavigator.tsx          # Auth stack, app tabs, nested stacks
│   ├── components/
│   │   └── CreateListModal.tsx       # New list creation modal
│   └── screens/
│       ├── auth/
│       │   ├── WelcomeScreen.tsx
│       │   ├── LoginScreen.tsx
│       │   ├── SignupScreen.tsx
│       │   └── GoogleScreen.tsx
│       └── app/
│           ├── HomeScreen.tsx
│           ├── ListsScreen.tsx
│           ├── InsideListScreen.tsx
│           ├── ExploreScreen.tsx
│           ├── CategoryScreen.tsx
│           ├── FriendsScreen.tsx
│           ├── AccountScreen.tsx
│           ├── EditProfileScreen.tsx
│           ├── NotificationsScreen.tsx
│           ├── PrivacyScreen.tsx
│           ├── SettingsScreen.tsx
│           └── HelpScreen.tsx
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Expo Go](https://expo.dev/go) on your phone (SDK 54)

### Install & Run

```bash
# Install dependencies
npm install

# Start the dev server
npx expo start
```

### Firebase Environment Variables

Set these in a `.env` file (or your Expo environment):

```bash
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...
```

Then:
- **Phone**: Scan the QR code with Expo Go (Android) or your Camera app (iOS)
- **Web**: Press `w` in the terminal to open in browser

### Other Commands

```bash
npx expo start --web        # Web only
npx expo start --clear      # Clear Metro cache
```

## Features

- **Lists** — Create, edit, and delete lists with custom colors and categories
- **Items** — Add, check off, and remove items within lists
- **Favorites** — Mark lists as favorites for quick access
- **Filters** — Filter by favorites, completed, draft, or shared
- **Categories** — Organize lists by type (Groceries, Recipes, Events, etc.)
- **Sharing** — Share lists with friends
- **Explore** — Browse list templates by category
- **Auth flow** — Firebase email/password login + signup

## Architecture Notes

- **Auth and data are backed by Firebase** — `AuthContext` handles Firebase Auth and `ListsContext` reads/writes Firestore.
- **Navigation** switches between an auth stack and app tabs based on auth state.
- **All styling** uses `StyleSheet.create()` — no CSS-in-JS or utility class libraries.
- **Modals** use React Native's `<Modal>` with slide animation.

## Firestore Rules and Local Backend Checks

This repo includes:
- `firestore.rules` for owner-only access
- `firestore.indexes.json` for index config
- `firebase.json` for Firestore + emulator settings

### Commands

```bash
# Run Auth + Firestore emulators
npm run firebase:emulators

# Deploy rules and indexes (after firebase login / project setup)
npm run firebase:deploy:rules
```

### MVP Verification Flow

1. Sign up with email/password.
2. Confirm a user profile document is created in `users/{uid}`.
3. Create, edit, and delete a list in `lists`.
4. Confirm only the owner can read/write the list per Firestore rules.

## License

MIT
