Status: ready-for-agent

# Appearance Mode (Theme Toggler)

## Problem Statement

Users have no control over the app's visual theme. The app always renders in light mode regardless of OS preference, and there is no way to override this per-app. Users who prefer dark mode must rely on a system-wide setting, and even then the app's custom-styled surfaces (cards, backgrounds, text) do not respond to it — only the navigation chrome adapts. There is no "Day / Moon / System" picker in Settings.

## Solution

Add an Appearance Mode setting to the Settings screen that lets the user choose between Day (light), Moon (dark), and System (follow the OS). The selection is saved and restored across launches. The full app — navigation chrome, SwiftUI surfaces on iOS, and all custom-styled views — responds to the selected mode. The app ships with a complete dark-mode color palette so that all surfaces look correct when Moon is active.

## User Stories

1. As a user, I want to open Settings and see an Appearance section, so that I know the app has a theme control.
2. As a user, I want to tap "Day" in the Appearance picker, so that the app switches to light mode regardless of my OS setting.
3. As a user, I want to tap "Moon" in the Appearance picker, so that the app switches to dark mode regardless of my OS setting.
4. As a user, I want to tap "System" in the Appearance picker, so that the app follows my device's OS appearance setting automatically.
5. As a user, I want my Appearance Mode choice to persist across app restarts, so that I do not need to set it every time I open the app.
6. As a user, I want all screens and cards to look correct in dark mode, so that text is readable and surfaces are not jarringly bright.
7. As a user on iOS, I want the Appearance picker to feel native, so that it uses the standard segmented control style inside the SwiftUI Form.
8. As a user on Android, I want the Appearance picker to match the visual style of the rest of the Settings screen, so that it uses the same segmented control used elsewhere.
9. As a user, I want colored icon backgrounds (brand blue, green, amber, red) in dark mode to use a tinted, low-opacity fill rather than the bright light-mode version, so that they do not stand out harshly against the dark background.
10. As a user, I want the navigation bars and system chrome to also switch to dark mode, so that the entire app feels consistent when Moon is selected.
11. As a user who selected Moon and then changes their OS to dark mode, I want the app to stay in Moon mode (not switch to dark twice or revert), so that my explicit override is respected.
12. As a user who selected System and then changes their OS to dark mode, I want the app to switch to dark mode immediately, so that System mode is live and reactive.
13. As a user, I want the status bar text to remain legible in both Day and Moon modes, so that the clock and battery indicator are always readable.

## Implementation Decisions

### New type: `AppearanceMode`

```ts
type AppearanceMode = 'light' | 'dark' | 'system';
```

### SQLite persistence

`AppearanceMode` is stored as the `appearanceMode` key in the existing `settings` key-value table (same `INSERT OR REPLACE` mechanism used by `incomeMode`, `budgetCycleDay`). The `AppSettings` interface gains an `appearanceMode` field. Default: `'system'`.

No schema migration is required — the settings table is already schemaless (key/value rows). Missing key reads as `undefined` and falls back to `'system'`.

### ThemeContext

A new React context lives in `src/theme/ThemeContext.tsx`. It:
- Reads `appearanceMode` from SQLite once on mount.
- Exposes `{ appearanceMode, resolvedScheme, setAppearanceMode, themeColors }`.
- `resolvedScheme` is `'light'` or `'dark'` (never `'system'`): when `appearanceMode` is `'system'`, it resolves using `useColorScheme()` from React Native.
- `setAppearanceMode` calls `saveSettings`, updates state, and calls `Appearance.setColorScheme('light' | 'dark' | null)` (null for system).
- `themeColors` is the full resolved color object for the active scheme.

The provider wraps the entire app in `app/_layout.tsx`.

### Removal of raw `useColorScheme` from `_layout.tsx`

The existing `useColorScheme()` call and the `ThemeProvider` driven directly from it are removed. `ThemeProvider` (react-navigation) is now fed from `resolvedScheme` out of `ThemeContext`.

### Dark color palette

Two palettes are exported from `src/theme/colors.ts`: `lightColors` and `darkColors`. A `useThemeColors()` hook (re-exported from `src/theme/ThemeContext.tsx`) returns the active one.

Semantic accent tokens (`brand`, `brandSoft`, `green`, `amber`, `red`, `redStrong`, `gold`) are identical in both palettes. Only surface and tint-background tokens have dark variants:

| Token | Light | Dark |
|---|---|---|
| `bg` | `#F7F7F9` | `#000000` |
| `systemGroupedBg` | `#F2F2F7` | `#1C1C1E` |
| `card` | `#FFFFFF` | `#2C2C2E` |
| `navy` | `#111827` | `#FFFFFF` |
| `gray` | `#6B7280` | `#8E8E93` |
| `gray2` | `#D1D5DB` | `#38383A` |
| `grayLight` | `#F3F4F6` | `#1C1C1E` |
| `sep` | `rgba(0,0,0,0.07)` | `rgba(255,255,255,0.10)` |
| `brandBg` | `#EEF1FE` | `rgba(79,110,247,0.15)` |
| `greenBg` | `#CCFBF1` | `rgba(13,148,136,0.15)` |
| `amberBg` | `#FEF3C7` | `rgba(217,119,6,0.15)` |
| `redBg` | `#FEE2E2` | `rgba(239,68,68,0.15)` |
| `goldBg` | `#FEF3C7` | `rgba(245,158,11,0.15)` |

### Style factory migration

All files in `src/screens/**/*.styles.ts` are converted from module-level `StyleSheet.create` constants to factory functions:

```ts
// Before
export const styles = StyleSheet.create({ container: { backgroundColor: colors.bg } });

// After
export const createStyles = (c: ThemeColors) =>
  StyleSheet.create({ container: { backgroundColor: c.bg } });
```

Each consuming component calls `const styles = createStyles(useThemeColors())` inside the component body.

Files that only reference semantic accent tokens that do not change between schemes may remain as static `StyleSheet.create` constants (no functional change needed). In practice, most style files reference at least one surface token (`bg`, `card`, `navy`, `gray`, `sep`) and must be migrated.

### iOS Settings: SwiftUI `Picker`

Inside `SettingsIOS`, a new SwiftUI `Section` titled "Appearance" contains a `Picker` with `pickerStyle('segmented')`. Options are labelled "Day", "Moon", "System" with tag values `'light'`, `'dark'`, `'system'` respectively. The `Host` receives a `preferredColorScheme` modifier driven by `resolvedScheme` from `ThemeContext`.

The `@expo/ui/swift-ui` `Picker` component (already installed at ^58.1.0) and `pickerStyle` / `preferredColorScheme` from `@expo/ui/swift-ui/modifiers` are used. No new dependency is introduced.

### Android Settings: `SegmentedControl`

Inside the Android `SettingsScreen`, a new card section "Appearance" contains a `SegmentedControl` from `@react-native-segmented-control/segmented-control` (already installed at 2.5.7) with values `['Day', 'Moon', 'System']`. Selecting a value calls `setAppearanceMode` from `ThemeContext`.

## Testing Decisions

Good tests for this feature assert observable behavior at the highest possible seam and do not assert on internal implementation details (which palette object is active, which internal state variable holds the value).

**Highest seam: Settings screen (Android path)**

The existing `__tests__/SettingsScreen.test.tsx` file is the right home. Tests should verify:
- The Appearance section renders with the three option labels (Day, Moon, System).
- Selecting "Moon" calls `saveSettings` with `{ appearanceMode: 'dark' }`.
- Selecting "System" calls `saveSettings` with `{ appearanceMode: 'system' }`.
- On mount, the picker reflects the value returned by `loadSettings` (e.g. if stored as `'dark'`, "Moon" is selected).

The iOS SwiftUI path renders via a native module that is not testable with RNTL; it is excluded from unit tests. Manual verification on a simulator is the check.

**Second seam: SQLite settings layer**

The existing `__tests__/db.test.ts` file (or a sibling `settings.test.ts`) should verify:
- `loadSettings` returns `'system'` as the default when no `appearanceMode` key exists.
- `saveSettings({ appearanceMode: 'dark' })` persists and `loadSettings` returns `'dark'` on the next read.
- Existing settings keys are unaffected by writing `appearanceMode`.

Prior art: all existing `loadSettings` / `saveSettings` coverage in `db.test.ts` follows this pattern.

**What not to test:**
- Internal ThemeContext state or reducer logic.
- Which specific hex value is in the resolved palette.
- That `Appearance.setColorScheme` was called — this is a side-effect into a system API; test the user-visible outcome (picker state) instead.

## Out of Scope

- Automatic per-screen or per-component dark-mode overrides (all screens use the single global Appearance Mode).
- Custom accent color theming beyond Day / Moon.
- AMOLED pure-black mode as a separate option.
- Scheduled appearance switching (e.g. "switch to Moon at sunset").
- Dark-mode support in the onboarding flow — it uses its own style files and can be a follow-up.
- Syncing the Appearance Mode preference to Supabase.

## Further Notes

- `preferredColorScheme(null)` is documented to reset the SwiftUI host to system; runtime behavior on iOS 26 is unverified. If it does not work, pass `resolvedScheme` (`'light' | 'dark'`) directly instead of null and accept that System mode will be pinned to whatever the OS reported at last launch.
- The `ThemeContext` resolves `'system'` using React Native's `useColorScheme()`. On Android this is live (reacts to OS changes at runtime). On iOS it is also live. If `Appearance.setColorScheme()` is called with `null` (system), the hook resumes reflecting OS changes.
- `grayLight` and `systemGroupedBg` share the same dark value (`#1C1C1E`). This is intentional — both map to iOS's `systemGroupedBackground` semantic color in dark mode.
