# 03: History screen polish

**What to build:** On iOS, the History tab gains a native navigation header titled "History" and a working empty state. A user with no expenses sees an informative message instead of a blank screen, and can add an expense from the header. Android is untouched.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [ ] The iOS History screen renders a native header titled "History" with a "+" button in the top-right, implemented by wrapping the existing `Toolbar` in a `NavigationStack` with a `navigationTitle`.
- [ ] Pressing the header "+" navigates to the Add Expense flow (`/add-expense`).
- [ ] When there are no expenses, the screen shows a native SwiftUI empty state (not RN `View`/`Text`) with the wording "📋 / No expenses yet / Tap + to log one", matching the Home empty state.
- [ ] Existing behaviour is preserved: swipe-to-delete and the long-press context menu still remove an expense, and populated sections still render grouped by date with day totals.
- [ ] Android History render branch is unchanged.
- [ ] Screen-level test (seeded in-memory DB): header "+" calls `router.push('/add-expense')`; with an empty DB the "No expenses yet" empty state renders.
