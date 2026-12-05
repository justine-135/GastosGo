# 02: Budgets screen polish

**What to build:** On iOS, the Budgets tab gains a native navigation header titled "Budgets", moves the month/year into the summary card, and restructures its category rows to match the Home Spending Cap layout. Android is untouched.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [ ] The iOS Budgets screen renders a native header titled "Budgets" with a "+" button in the top-right, implemented by wrapping the existing `Toolbar` in a `NavigationStack` with a `navigationTitle`.
- [ ] Pressing the header "+" navigates to the Add Expense flow (`/add-expense`).
- [ ] The summary section is no longer titled with the month; the current month/year (`currentMonthLabel()`) appears as a caption line inside the summary card above the "₱spent of ₱cap" total, with a full-width `ProgressView`.
- [ ] Each category row is laid out as icon · name (flexible width) · "₱spent of ₱n" · full-width `ProgressView`, reading identically to the Home per-category rows.
- [ ] Tapping a category still navigates to `/budget-edit` with the category id.
- [ ] Android Budgets render branch is unchanged.
- [ ] Screen-level test (seeded in-memory DB): header "+" calls `router.push('/add-expense')`; tapping a category calls `router.push` to `/budget-edit` with the correct category id.
