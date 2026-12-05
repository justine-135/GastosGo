# 06: Remove old `colors` static alias (contract)

**What to build:** Complete the expand-contract refactor by deleting the backward-compat `colors` alias introduced in ticket 02. After this ticket, there is no static `colors` export that could accidentally be imported for surface tokens — every caller uses `useThemeColors()` or imports the named `lightColors`/`darkColors` directly for static contexts. The theme system is the single source of truth for all color values.

**Blocked by:** 03 (style factory — tabs & settings), 04 (style factory — modals & components), 05 (Appearance picker)

**Status:** ready-for-agent

- [ ] The backward-compat `colors` alias is removed from `src/theme/colors.ts`
- [ ] `src/theme/index.ts` no longer re-exports `colors`; it exports `lightColors`, `darkColors`, `ThemeColors`, and `useThemeColors` instead
- [ ] No file in `src/screens/`, `src/components/`, or `app/` imports `colors` from `src/theme` for surface/background tokens
- [ ] Any remaining imports of `colors` for semantic accent tokens that are identical in both schemes are either updated to `lightColors` or inlined — no ambiguous `colors` reference remains
- [ ] TypeScript compiles with no errors after the alias is removed
- [ ] All existing tests pass
