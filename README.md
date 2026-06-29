# OneTap

OneTap is an offline-first smoking reduction tracker for Android. Its primary interaction is deliberately atomic: **one tap logs one cigarette**. The home-screen widget and ongoing notification write directly to the same on-device SQLite database as the React Native app, so logging works when the JS runtime is stopped and never requires a network connection.

## Product status

- Expo SDK 56 / React Native 0.85 / strict TypeScript
- Expo Router with dashboard, statistics, timeline, savings, and settings
- SQLite history with immutable timestamped logs and transactional corrections
- Android home-screen widget with light/dark resources and responsive sizing
- Android ongoing notification with native one-tap action
- Local JSON backup/import and CSV export
- No backend, analytics SDK, account, remote API, or internet permission

This repository includes the generated `android/` project because the widget and notification are native product surfaces. It must run as a development build or release build; Expo Go cannot host those components.

## Run locally

Prerequisites: Node 22.13+, Android Studio with SDK 36, JDK 17, and an emulator or Android 7+ device.

```bash
npm install
npm run typecheck
npm run android
```

The first Android build creates a development client. Start Metro later with `npm start`.

Do not run `expo prebuild --clean` casually: `android/` is intentionally committed. The custom module itself lives in `modules/onetap-native`, is autolinked by Expo, and remains the canonical source for the widget/notification implementation.

## Release build

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile production
```

`eas.json` produces an AAB for Play Store release and internal APKs for development/preview. Before submission, replace the scaffold icon assets, set the final application version/versionCode, create a signing project in EAS, and complete the physical-device checklist below.

## Architecture

```text
React Native UI ─┐
                 ├─ Expo SQLite: files/SQLite/onetap.db ── immutable log history
Android widget ──┤
Ongoing notice ──┘
```

SQLite is the only source of truth. App logging uses an exclusive transaction. Native widget and notification actions open the identical database path, insert the timestamp/date/time/price/running count in a transaction, then synchronously redraw both Android surfaces. When the app becomes active, Zustand reloads aggregates and history from SQLite.

Key boundaries:

- `src/database`: schema migrations and repositories; UI never issues SQL.
- `src/store`: Zustand orchestration and in-memory snapshots, not persistence.
- `src/features`: feature-owned UI such as reduction challenges.
- `src/services`: native surface bridge and local data portability.
- `modules/onetap-native`: Expo local module, widget receiver, notification receiver, boot restoration, and Android resources.
- `src/components`: reusable accessible product primitives.
- `PRODUCT.md` and `DESIGN.md`: product strategy and visual-system decisions.

The boundaries leave room for optional sync/accounts later: a sync adapter can consume repository changes without changing local ownership or UI queries. WearOS/Health integrations can call the same logging use case. SQLite IDs and timestamps are already suitable for eventual conflict-aware replication.

## Data model and calculations

`cigarette_logs` stores `id`, epoch `timestamp`, local `date`, local `time`, historical `price`, and `daily_count`. Logs are never overwritten. A correction deletes the selected row and transactionally renumbers that day.

Savings use the onboarding baseline: `max(0, baseline - actual) × unit price`. A streak is a consecutive calendar-day run at or below the current daily goal, bounded by the onboarding date. Price is captured on every log, so changing pack price does not rewrite past spending. Projections use the observed average since onboarding.

## Android behavior

- The app requests Android 13+ notification permission during onboarding.
- The ongoing notification uses a low-importance channel, is silent, non-alerting, and restored after boot/package replacement.
- Widget and notification `PendingIntent` actions target a non-exported receiver and never open a confirmation screen.
- Widget colors use `values` / `values-night`; resizing hides secondary streak content on narrow instances.
- Android force-stop disables receivers until the user opens the app again. This is an operating-system constraint and should be explained in support material.

## Privacy and offline guarantees

The release manifest removes the `INTERNET`, overlay, and legacy storage permissions and the app contains no remote client. Development builds retain network/overlay access only because Metro and the Expo developer menu require them. Imports and exports use Android's document/share sheets. See [docs/PRIVACY.md](docs/PRIVACY.md).

## Verification checklist

1. Finish onboarding with notification permission allowed.
2. Add the OneTap widget from Settings and test small/large sizes in light and dark system themes.
3. Tap `+` on the widget with the app foregrounded, backgrounded, and swiped away; count, savings, and notification must update immediately.
4. Repeat from the notification action and verify a single new timeline row per tap.
5. Reboot the device and verify the ongoing notification returns.
6. Deny notification permission and verify the app remains functional without it.
7. Change price/goal and confirm new logs capture the new price while old rows remain unchanged.
8. Export JSON, reset, import JSON, and compare timeline totals.
9. Test airplane mode from first launch through export.
10. Run `npm run typecheck`, `npx expo-doctor`, and an Android release build before each store submission.

## Known platform scope

The React Native screens are portable, but the required widget and ongoing notification are Android implementations. An iOS release would need a separate WidgetKit/App Intent design and cannot promise an Android-style permanent notification.
