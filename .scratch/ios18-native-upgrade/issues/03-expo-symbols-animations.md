# 03: Add SF Symbols 6 animations via `expo-symbols`

**What to build:** Install `expo-symbols` and add symbol animations to key icon touchpoints so the app feels alive on iOS 18. Tab bar icons get a `bounce` on selection; the "+" header button gets a `bounce` on press; destructive confirmation icons get a `wiggle`. On Android and below iOS 18 the icons render without animation (graceful no-op).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] `expo-symbols` installed via `npx expo install expo-symbols`
- [ ] Tab bar icons replaced with `SymbolView` components; selected tab icon bounces on activation
- [ ] "+" header button icon replaced with `SymbolView`; bounces on press
- [ ] At least one destructive confirmation icon (e.g. delete expense) uses `wiggle` animationSpec
- [ ] `animationSpec` is only passed where the symbol name exists on the target iOS version; no crash on iOS < 18 or Android
- [ ] Feather icon fallbacks remain intact for any symbol without a cross-platform equivalent
