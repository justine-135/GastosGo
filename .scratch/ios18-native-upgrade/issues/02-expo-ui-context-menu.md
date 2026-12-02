# 02: Migrate action sheets to `@expo/ui/swift-ui` ContextMenu and Menu

**What to build:** Replace `@expo/react-native-action-sheet` usages with `ContextMenu` (long-press trigger) and `Menu` (tap dropdown trigger) from `@expo/ui/swift-ui`, so multi-choice interactions render as native SwiftUI menus on iOS. Destructive confirmations that need Android support keep a cross-platform fallback (Alert or the universal `@expo/ui` equivalents). After this ticket, `@expo/react-native-action-sheet` and its `ActionSheetProvider` wrapper are removed if no callers remain.

**Blocked by:** 01 — `@expo/ui` must be installed first

**Status:** resolved

- [x] All `showActionSheetWithOptions` call sites surveyed; each is reclassified as long-press (ContextMenu) or tap-dropdown (Menu)
- [x] Each call site replaced with the appropriate `@expo/ui/swift-ui` component; destructive items use `role="destructive"`
- [x] `ActionSheetProvider` wrapper removed from the root layout
- [x] `@expo/react-native-action-sheet` removed from `package.json` if no callers remain
- [x] Menus open correctly in History and any other screen that had action sheets on iOS
- [x] Android still shows a usable interaction (Alert fallback or universal variant) for any destructive confirmation
