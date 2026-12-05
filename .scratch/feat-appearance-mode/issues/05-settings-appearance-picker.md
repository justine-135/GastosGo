# 05: Settings screen Appearance picker

**What to build:** Add a visible Appearance Mode control to the Settings screen. After this ticket, users can open Settings, see an "Appearance" section, tap Day / Moon / System, and have the app immediately switch to the selected scheme. The preference is saved and survives an app restart. iOS uses a native SwiftUI segmented picker; Android uses the existing SegmentedControl component.

**Blocked by:** 02 (Dark palette + ThemeContext)

**Status:** ready-for-agent

- [ ] A new "Appearance" section appears in the Settings screen on both iOS and Android
- [ ] The section contains a segmented control with three options labelled "Day", "Moon", "System"
- [ ] "Day" selects `'light'` Appearance Mode, "Moon" selects `'dark'`, "System" selects `'system'`
- [ ] Tapping an option immediately applies the scheme to the whole app via `setAppearanceMode` from `ThemeContext`
- [ ] The picker reflects the currently saved preference on mount (e.g. if stored as `'dark'`, "Moon" is selected)
- [ ] iOS: Appearance section uses a SwiftUI `Picker` with `pickerStyle('segmented')` inside the existing SwiftUI `Form`
- [ ] iOS: `preferredColorScheme` modifier is applied to the SwiftUI `Host` driven by `resolvedScheme`
- [ ] Android: Appearance section uses `@react-native-segmented-control/segmented-control` matching the existing Settings card style
- [ ] `SettingsScreen.test.tsx` updated: Appearance section renders with three labels
- [ ] `SettingsScreen.test.tsx` updated: selecting "Moon" calls `saveSettings` with `{ appearanceMode: 'dark' }`
- [ ] `SettingsScreen.test.tsx` updated: on mount with stored `appearanceMode: 'dark'`, "Moon" option is selected
