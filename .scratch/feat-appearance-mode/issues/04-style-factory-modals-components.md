# 04: Style factory migration — modal screens + components

**What to build:** Migrate the remaining in-scope style files — the modal/push screens and shared components — to theme-aware factory functions. After this ticket, the Add Expense sheet, Budget Edit, Category Picker, Recurring Rules screens, and shared components (TabBar, NewCyclePrompt, Placeholder) all render correctly in dark mode.

**Blocked by:** 02 (Dark palette + ThemeContext)

**Status:** ready-for-agent

Style files to migrate:
- `src/screens/add-expense.styles.ts`
- `src/screens/budget-edit.styles.ts`
- `src/screens/category-picker.styles.ts`
- `src/screens/recurring-rule-sheet.styles.ts`
- `src/screens/recurring-rules.styles.ts`
- `src/components/NewCyclePrompt.styles.ts`
- `src/components/Placeholder.styles.ts`
- `src/components/TabBar.styles.ts`

Each consuming component calls `const styles = createStyles(useThemeColors())` inside the component body.

- [ ] All 8 style files above converted to `createStyles` factory pattern
- [ ] Each consuming component updated to call `useThemeColors()` and pass result to `createStyles`
- [ ] No component in this batch imports the old static `colors` object for surface/background tokens
- [ ] Add Expense sheet renders correct dark surfaces when Moon is active
- [ ] Budget Edit screen renders correct dark surfaces when Moon is active
- [ ] Category Picker screen renders correct dark surfaces when Moon is active
- [ ] Recurring Rules screens render correct dark surfaces when Moon is active
- [ ] TabBar, NewCyclePrompt, Placeholder components render correctly in dark mode
- [ ] Existing component-level tests (`TabBar.test.tsx`, `HeaderPlusButton.test.tsx`, etc.) continue to pass
