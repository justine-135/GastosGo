# 02: Dark palette + ThemeContext

**What to build:** Introduce the app's theming foundation. After this ticket, the app reads the saved Appearance Mode on startup, calls the right system APIs to apply it, and exposes a `useThemeColors()` hook that any component can call to get the correct color set for the active scheme. The old `colors` export remains in place as an alias so no existing screen breaks yet. Navigation chrome (react-navigation) responds to the active scheme.

**Blocked by:** 01 (SQLite settings — `appearanceMode` field)

**Status:** ready-for-agent

- [ ] `lightColors` and `darkColors` objects are exported from `src/theme/colors`, each containing the full color palette
- [ ] `ThemeColors` type is exported and matches the shape of both palettes
- [ ] Dark palette values match the agreed tokens (surface neutrals dark, semantic accents unchanged):
  - `bg` → `#000000`, `systemGroupedBg` → `#1C1C1E`, `card` → `#2C2C2E`
  - `navy` → `#FFFFFF`, `gray` → `#8E8E93`, `gray2` → `#38383A`, `grayLight` → `#1C1C1E`
  - `sep` → `rgba(255,255,255,0.10)`
  - `brandBg` → `rgba(79,110,247,0.15)`, `greenBg` → `rgba(13,148,136,0.15)`, `amberBg` → `rgba(217,119,6,0.15)`, `redBg` → `rgba(239,68,68,0.15)`, `goldBg` → `rgba(245,158,11,0.15)`
  - `brand`, `brandSoft`, `green`, `amber`, `red`, `redStrong`, `gold` identical in both palettes
- [ ] Old `colors` export kept as an alias for `lightColors` (backward compat — no existing import breaks)
- [ ] `ThemeContext` provides `{ appearanceMode, resolvedScheme, setAppearanceMode, themeColors }`
- [ ] `resolvedScheme` is always `'light'` or `'dark'` (never `'system'`); when `appearanceMode` is `'system'` it reflects `useColorScheme()` from React Native
- [ ] `setAppearanceMode` persists to SQLite via `saveSettings`, updates context state, and calls `Appearance.setColorScheme('light' | 'dark' | null)` (null for system)
- [ ] `useThemeColors()` hook is exported and returns `themeColors` from context
- [ ] `ThemeContext.Provider` wraps the app in `app/_layout.tsx`
- [ ] `ThemeProvider` from react-navigation in `_layout.tsx` is fed from `resolvedScheme` (not from raw `useColorScheme()`)
- [ ] Raw `useColorScheme()` import removed from `_layout.tsx`
- [ ] App boots, navigation chrome switches between light/dark when OS preference changes (System mode) or when the stored preference is `'light'`/`'dark'`
