# Security Specification — RAK SPORTS Visitor Analytics

## 1. Data Invariants
1. Every document in `/daily_visits/{dateId}` MUST use a valid IST calendar date ID (`YYYY-MM-DD`, 10 chars, matching `^20[2-9][0-9]-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$`).
2. `data.date` MUST strictly equal `{dateId}` on create and remain immutable on update.
3. No PII (emails, phones, IP addresses, user agents, names) or extra shadow fields are ever allowed in `/daily_visits/{dateId}`.
4. Initial document creation can only seed counters at `0` or `1` (at most 1 visit or 1 WhatsApp click), preventing arbitrary counter inflation.
5. Every update MUST follow a strict named Action (`recordVisit` or `recordWhatsappClick`) using `affectedKeys().hasOnly(...)` and monotonic `+1` increments only (no decrements, no jumps > 1).
6. `updatedAt` MUST equal `request.time` (server timestamp) on every create and update.
7. Deletion of `/daily_visits/{dateId}` documents is strictly forbidden (`allow delete: if false`).
8. All unknown collections/paths default to deny (`match /{document=**} { allow read, write: if false; }`).

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Shadow Field Injection**: Create/update with extra key `{ isVerified: true }`.
2. **Invalid Date Document ID**: Create `/daily_visits/../../etc/passwd` or 1.5KB junk ID.
3. **Date/ID Mismatch**: Create `/daily_visits/2026-12-20` with `{ date: "2026-12-21", ... }`.
4. **Counter Inflation on Create**: Create with `{ totalVisits: 999999 }`.
5. **Counter Jump on Update**: Update `totalVisits` from `5` to `500`.
6. **Counter Decrement / Tampering**: Update `totalVisits` from `5` to `0`.
7. **Immutable Date Mutation**: Update changing `date` field.
8. **Forged Client Timestamp**: Create/update with client-chosen past/future `updatedAt != request.time`.
9. **Mixed-Action Mutation**: Single update incrementing both `totalVisits` and `whatsappClicks` simultaneously.
10. **Device Count Mismatch**: Visit update incrementing `totalVisits` by `+1` while incrementing both `mobileVisits` and `desktopVisits` by `+1`.
11. **Type Poisoning**: Update `whatsappClicks` to a string `"100"` or float `1.5`.
12. **History Wipe (Delete)**: Delete `/daily_visits/2026-12-20`.
