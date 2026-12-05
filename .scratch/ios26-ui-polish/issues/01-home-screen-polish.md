# 01: Home screen polish

**What to build:** On iOS, the Home tab gains a native navigation header and a cleaned-up Spending Cap, Upcoming Bills, and Recent layout. A user can add an expense from the header, and the spending/bills/recent sections read clearly and consistently. Android is untouched.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [ ] The iOS Home screen renders a native header titled "Home" with a "+" button in the top-right, implemented by wrapping the existing `Toolbar` in a `NavigationStack` with a `navigationTitle`.
- [ ] Pressing the header "+" navigates to the Add Expense flow (`/add-expense`).
- [ ] Spending Cap card shows a secondary "Remaining this cycle" label, then the remaining amount and "of ₱n cap" on one baseline (`alignment="firstTextBaseline"`), then a full-width `ProgressView`.
- [ ] Each Spending Cap per-category row shows the name left and the remaining amount right-aligned (name takes flexible width), with the category `ProgressView` below; an over-budget remaining amount stays red.
- [ ] Upcoming Bills no longer repeats its own title inside the section, and its "See All" is anchored to the right edge (via `Spacer`) and navigates to `/recurring-rules`.
- [ ] Recent has a right-anchored "See All" that navigates to the History tab, shown only when there is at least one recent expense.
- [ ] Bills and Recent rows are vertically centered (`alignment="center"`).
- [ ] Existing behaviour is preserved: Pay/Skip act on recurring rules, swipe-to-delete removes a recent expense, and the empty state wording matches History.
- [ ] Android Home render branch is unchanged.
- [ ] Screen-level test (seeded in-memory DB): header "+" calls `router.push('/add-expense')`; Upcoming Bills "See All" calls `router.push('/recurring-rules')`; Recent "See All" calls `router.push('/history')` and is absent when there are no expenses.
