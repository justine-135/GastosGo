# 03: Style factory migration — tab screens + settings screens

**What to build:** Migrate the tab screens and settings screens from static stylesheet constants to theme-aware factory functions. After this ticket, the Home, Budgets, History, and Settings tab screens, plus all four settings sub-screens (Income Mode, Budget Cycle, Recently Deleted, Reset Cycle) and the tab layout, visually adapt when Appearance Mode is Moon — backgrounds go dark, text turns light, separators and cards use their dark-mode values.

**Blocked by:** 02 (Dark palette + ThemeContext)

**Status:** ready-for-agent

Style files to migrate (convert `export const styles = StyleSheet.create(...)` → `export const createStyles = (c: ThemeColors) => StyleSheet.create(...)`):
- `src/screens/tabs/_layout.styles.ts`
- `src/screens/tabs/index.styles.ts`
- `src/screens/tabs/budgets.styles.ts`
- `src/screens/tabs/history.styles.ts`
- `src/screens/tabs/settings.styles.ts`
- `src/screens/settings/income-mode.styles.ts`
- `src/screens/settings/budget-cycle.styles.ts`
- `src/screens/settings/recently-deleted.styles.ts`
- `src/screens/settings/reset-cycle.styles.ts`

Each consuming screen component calls `const styles = createStyles(useThemeColors())` inside the component body.

- [ ] All 9 style files above converted to `createStyles` factory pattern
- [ ] Each consuming screen/component updated to call `useThemeColors()` and pass result to `createStyles`
- [ ] No screen in this batch imports the old static `colors` object for surface/background tokens (may still import it for unchanged semantic accents if any remain)
- [ ] Home screen renders correct dark surfaces when Moon is active
- [ ] Budgets screen renders correct dark surfaces when Moon is active
- [ ] History screen renders correct dark surfaces when Moon is active
- [ ] Settings screen renders correct dark surfaces when Moon is active
- [ ] All four settings sub-screens render correct dark surfaces when Moon is active
- [ ] Existing screen-level tests in `__tests__/` continue to pass (no regressions)
