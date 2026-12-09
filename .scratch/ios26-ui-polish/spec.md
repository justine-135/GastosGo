Status: ready-for-agent

# Spec: iOS 26 UI Polish — Header Add Button, Card Cleanup, Empty States

## Problem Statement

After the iOS 26 Liquid Glass migration moved Home, Budgets, and History to native `@expo/ui/swift-ui` `Form`/`Section` trees, several rough edges remain on iOS:

- The Add Expense "+" button does not appear anywhere on the tab screens — tapping has no entry point from Home, Budgets, or History.
- The Spending Cap card on Home reads awkwardly: the "Remaining this cycle" block, the "₱x of ₱n cap" line, and the progress indicator are stacked without a clear hierarchy, and the per-category rows don't align their remaining amounts.
- The Upcoming Bills section on Home repeats its own title (the section is already titled "Upcoming Bills") and its "See All" button is not anchored to the right edge. The Recent section has no "See All" affordance at all.
- The History screen shows nothing when there are no expenses — the empty-state markup is React Native `View`/`Text` nested inside a native `List`, which does not render.
- The Budgets screen uses the month/year as its heading instead of a clear "Budgets" title, and its category rows and "₱x of ₱n" summary are laid out inconsistently with the equivalent rows on Home.

Users see a half-finished native UI with no way to add an expense from the main tabs.

## Solution

Finish the native iOS chrome and polish the already-migrated screens:

- Give each iOS tab screen a real native navigation header by wrapping its existing `Toolbar` in a `NavigationStack` with a `navigationTitle`. This renders the `topBarTrailing` "+" button (which was already written but had no navigation bar to live in) and supplies the screen title.
- Tidy the Spending Cap and Budgets cards into a consistent icon · name · amount · progress layout with baseline-aligned amounts and full-width progress bars.
- Remove the duplicate Upcoming Bills title, right-anchor "See All", and add a "See All" → History affordance to Recent.
- Replace History's non-rendering empty state with native SwiftUI views, using one consistent empty-state wording across screens.

All changes are iOS-only; the Android render branches are untouched. The decorative card-background restoration that was originally requested for the Savings Gap, Spending Cap, and Budgets cards is explicitly dropped — the native grouped `Section` background is kept as-is.

## User Stories

1. As an iOS user on the Home tab, I want a "+" button in the navigation header, so that I can start logging an expense from the main screen.
2. As an iOS user on the Budgets tab, I want a "+" button in the navigation header, so that I can log an expense without leaving the tab.
3. As an iOS user on the History tab, I want a "+" button in the navigation header, so that I can log an expense directly from my history.
4. As an iOS user, I want each tab to show its own native title ("Home", "Budgets", "History") in the navigation bar, so that the app reads like a native iOS app.
5. As an iOS user on the Budgets tab, I want the screen titled "Budgets" rather than the current month, so that the tab's purpose is clear at a glance.
6. As an iOS user on the Budgets tab, I want the current month/year shown inside the summary card, so that I still know which cycle I am viewing.
7. As an iOS user, I want the Spending Cap card to show a clear "Remaining this cycle" label above a prominent remaining amount, so that I immediately understand what the big number means.
8. As an iOS user, I want the "₱x of ₱n cap" to sit on the same baseline as the remaining amount rather than wrapping to its own awkward line, so that the cap figure reads cleanly.
9. As an iOS user, I want the Spending Cap progress bar to span the full width of the card, so that progress is easy to read.
10. As an iOS user, I want each per-category row under Spending Cap to show the category name on the left and its remaining amount aligned to the right, so that I can scan category balances quickly.
11. As an iOS user, I want an over-budget category's remaining amount shown in red, so that overspending is obvious (preserved from current behaviour).
12. As an iOS user on the Home tab, I want the Upcoming Bills section to not repeat its own title inside the card, so that the section is not visually redundant.
13. As an iOS user on the Home tab, I want the Upcoming Bills "See All" button anchored to the right edge of the section, so that it follows the expected iOS list-header convention.
14. As an iOS user on the Home tab, I want the Recent section to have a "See All" button that takes me to the History tab, so that I can review older expenses.
15. As an iOS user, I want the Recent "See All" to appear only when there are expenses, so that the affordance is not shown next to an empty state.
16. As an iOS user, I want row content in the bills and recent lists vertically centered, so that icons, labels, and amounts line up.
17. As an iOS user on the History tab with no expenses, I want a native empty-state message ("No expenses yet / Tap + to log one"), so that the empty screen is informative instead of blank.
18. As an iOS user, I want the empty-state wording to be identical on Home and History, so that the app feels consistent.
19. As an iOS user, I want all of these changes to leave existing navigation working — tapping a category still opens budget edit, Pay/Skip still act on recurring rules, swipe-to-delete still removes an expense — so that no existing behaviour regresses.
20. As an Android user, I want my screens unchanged, so that the iOS polish does not alter the Android experience.

## Implementation Decisions

### Platform gating
All changes live inside the existing `Platform.OS === 'ios'` branches of the three screen modules. The Android render trees are not modified.

### Native header via NavigationStack
Each iOS screen's existing `Toolbar` (which already contains a `topBarTrailing` "+" `Button`) is wrapped in a `NavigationStack` from `@expo/ui/swift-ui`, and the `Toolbar` carries a `navigationTitle` modifier ("Home", "Budgets", "History"). This is the required container: `topBarTrailing` placement only resolves into a navigation bar inside a `NavigationStack`, which is why the button currently does not render. `NativeTabs` provides no top header, so the header is created per screen. A screen-level large-title header newly appears on each iOS tab as a result; this is intended.

### Budgets title and month placement
The "Budgets" title is supplied by the screen's `navigationTitle`, not by a `Section` title. The summary section is left untitled to avoid a heading duplicated with the nav bar, and the current month/year (`currentMonthLabel()`) is moved to a caption line inside the summary card, above the `₱spent of ₱cap` total.

### Spending Cap card layout
The remaining-amount block becomes: a secondary "Remaining this cycle" label, then an `HStack` with `alignment="firstTextBaseline"` holding the large remaining amount and the secondary "of ₱n cap" caption on one baseline, then a full-width `ProgressView`. Per-category rows become an `HStack` where the category name takes `frame({ maxWidth: Infinity, alignment: 'leading' })` so the remaining amount right-aligns, with the category `ProgressView` below.

### Budgets category rows
Each category row is restructured to match the Spending Cap row shape: icon · name (flexible width) · "₱spent of ₱n" · full-width `ProgressView`, so Home and Budgets category rows read identically.

### Upcoming Bills and Recent sections
The duplicate inner "Upcoming Bills" title row is removed; the section's own `Section` title stands alone. "See All" is right-anchored using a `Spacer` inside an `HStack`. The Recent section gains the same right-anchored "See All" pattern, navigating to the History tab, shown only when the recent list is non-empty. Bills and recent row `HStack`s use `alignment="center"`.

### Empty states
History's React Native `View`/`Text` empty block (which does not render inside the native `List`) is replaced with a native `VStack` of `Text` views. The wording is unified across Home and History to the emoji "📋", "No expenses yet", and "Tap + to log one". The earlier "No history" wording is superseded by this consistent copy.

### Dropped
Restoring the decorative card backgrounds (Savings Gap ring/dot/hero, Budgets summary ring) is out — the native grouped `Section` background is kept unchanged on all three cards.

## Testing Decisions

A good test verifies observable behaviour at the screen boundary — what the user can trigger and see — not SwiftUI tree shape, style values, or `NavigationStack` internals.

### Seam
One seam per screen: the default export of `HomeScreen`, `BudgetsScreen`, and `HistoryScreen`, rendered with a seeded in-memory SQLite DB. This reuses the existing `__tests__/` pattern; no new seam is introduced.

### Modules to test
- **HomeScreen**: the header "+" press calls `router.push('/add-expense')`; Upcoming Bills "See All" calls `router.push('/recurring-rules')`; Recent "See All" calls `router.push('/history')` and is absent when there are no expenses.
- **BudgetsScreen**: the header "+" press calls `router.push('/add-expense')`; tapping a category still navigates to `/budget-edit` with the category id.
- **HistoryScreen**: the header "+" press calls `router.push('/add-expense')`; with an empty DB, the "No expenses yet" empty state renders.

### Prior art
Component tests in `__tests__/` use `jest-expo` with `@testing-library/react-native` and the in-memory DB driver — `SettingsScreen.test.tsx`, `HistoryActionSheet.test.tsx`, and `HeaderPlusButton.test.tsx` are the closest prior art for screen render + press-to-navigate assertions. Follow those patterns.

## Out of Scope

- Android UI changes of any kind.
- Restoring the decorative card backgrounds (Savings Gap, Spending Cap, Budgets summary) — explicitly dropped.
- Any change to the underlying data, DB schema, or the savings-gap / spending-cap computations.
- The Add Expense sheet itself and its form fields.
- Visual regression / snapshot testing of SwiftUI layout (header placement, baseline alignment, card spacing) — verified manually on device/simulator, not in unit tests.
- Double-tap-to-pop-to-root and other `NativeTabs` navigation behaviours.

## Further Notes

- The "+" button code already existed in each screen's `Toolbar` before this work; the fix is structural (adding the `NavigationStack` container), not new UI.
- Adding a `NavigationStack` introduces a native large-title header where the iOS tab screens previously had none. This is the intended mechanism for both the title and the "+" button, confirmed with the user.
- Because the iOS branches render `@expo/ui/swift-ui` natively, press/navigation and empty-state behaviour are unit-testable under `jest-expo`, but layout and placement outcomes are not — simulator verification is required for sign-off.
- `src/theme/` is unchanged; brand colour continues to be passed to `tint()` and `PlatformColor('label')` is used for primary text inside `Host` trees, consistent with the Liquid Glass migration.
