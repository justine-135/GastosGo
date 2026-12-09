# 01: SQLite settings — `appearanceMode` field

**What to build:** Extend the app's settings persistence layer so it can store and retrieve the user's Appearance Mode preference. After this ticket, calling `loadSettings` on a fresh install returns `appearanceMode: 'system'` by default, and after a `saveSettings({ appearanceMode: 'dark' })` call, the next `loadSettings` returns `'dark'`. Nothing in the UI changes yet.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] `AppearanceMode` type (`'light' | 'dark' | 'system'`) is exported from the settings module
- [ ] `AppSettings` interface includes `appearanceMode: AppearanceMode`
- [ ] `loadSettings` returns `'system'` as the default when no `appearanceMode` key exists in the SQLite settings table
- [ ] `saveSettings({ appearanceMode: ... })` persists the value and `loadSettings` returns it on the next read
- [ ] Saving other settings keys alongside `appearanceMode` does not corrupt either value
- [ ] SQLite test: default is `'system'` on a fresh db
- [ ] SQLite test: round-trips `'light'`, `'dark'`, `'system'`
- [ ] SQLite test: existing settings keys (e.g. `incomeMode`) are unaffected by writing `appearanceMode`
