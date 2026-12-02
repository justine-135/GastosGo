# 01: Install `@expo/ui` — migrate Switch and SegmentedControl

**What to build:** Replace the React Native core `Switch` and `@react-native-segmented-control/segmented-control` with their `@expo/ui` equivalents so both controls render as true SwiftUI on iOS. After this ticket, `@react-native-segmented-control/segmented-control` is removed from `package.json`.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] `@expo/ui` installed via `npx expo install @expo/ui`
- [x] Every `Switch` import changed from `react-native` to `@expo/ui`; props align with the new API
- [x] Every `SegmentedControl` import changed from `@react-native-segmented-control/segmented-control` to `@expo/ui`; props align
- [x] `@react-native-segmented-control/segmented-control` removed from `package.json` and `node_modules`
- [x] Controls render and function correctly in the Settings and Income Mode screens on iOS
- [x] No Android or web regressions (use the universal `@expo/ui` exports, not `@expo/ui/swift-ui`)
