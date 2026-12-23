# Security Specification — RAK SPORTS Storefront Analytics & Promo Banner

## 1. Data Invariants
### Collection: `/daily_visits/{dateId}`
1. Every document in `/daily_visits/{dateId}` MUST use a valid IST calendar date ID (`YYYY-MM-DD`, 10 chars, matching `^20[2-9][0-9]-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$`).
2. `data.date` MUST strictly equal `{dateId}` on create and remain immutable on update.
3. No PII (emails, phones, IP addresses, user agents, names) or extra shadow fields are ever allowed in `/daily_visits/{dateId}`.
4. Initial document creation can only seed counters at `0` or `1` (at most 1 visit or 1 WhatsApp click), preventing arbitrary counter inflation.
5. Every update MUST follow a strict named Action (`recordVisit` or `recordWhatsappClick`) using `affectedKeys().hasOnly(...)` and monotonic `+1` increments only (no decrements, no jumps > 1).
6. `updatedAt` MUST equal `request.time` (server timestamp) on every create and update.
7. Deletion of `/daily_visits/{dateId}` documents is strictly forbidden (`allow delete: if false`).

### Collection: `/store_banners/{bannerId}`
8. Only the fixed singleton document ID `hero_banner` is permitted (`bannerId == 'hero_banner'`). Listing the collection is forbidden (`allow list: if false`).
9. Public visitors may only `get` `/store_banners/hero_banner`. All writes (`create`, `update`, `delete`) require a verified store admin (`isAdmin()` checking `request.auth != null && request.auth.token.email_verified == true` and matching bootstrapped admin email or `/admins/{uid}`).
10. `imageUrl` MUST be `<= 500000` characters and either empty, an `https://` URL, or a `data:image/(webp|jpeg|png);base64,...` URI (blocks `javascript:` and `data:text/html` XSS payloads).
11. `updatedBy` MUST strictly equal `request.auth.uid` and `updatedAt` MUST equal `request.time` on every create/update.
12. All unknown collections/paths default to deny (`match /{document=**} { allow read, write: if false; }`).

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Shadow Field Injection**: Create/update `/daily_visits/2026-12-20` or `/store_banners/hero_banner` with extra key `{ isVerified: true }`.
2. **Invalid Document ID**: Create `/daily_visits/../../etc/passwd` or `/store_banners/evil_banner`.
3. **Date/ID Mismatch**: Create `/daily_visits/2026-12-20` with `{ date: "2026-12-21", ... }`.
4. **Counter Inflation on Create**: Create `/daily_visits/2026-12-20` with `{ totalVisits: 999999 }`.
5. **Counter Jump / Decrement on Update**: Update `totalVisits` from `5` to `500` or `0`.
6. **Unauthenticated Banner Defacement**: Anonymous or non-admin user attempts to create/update/delete `/store_banners/hero_banner`.
7. **Unverified Admin Email Spoof**: Authenticated token with admin email but `email_verified: false` attempts to write `/store_banners/hero_banner`.
8. **XSS Scheme Injection in Banner**: Admin attempts to store `imageUrl: "javascript:alert(1)"` or `"data:text/html;base64,..."`.
9. **Oversized Banner Payload**: Admin attempts to store `imageUrl` > 500,000 chars or `altText` > 140 chars.
10. **Identity Spoofing in Banner**: Admin writes `updatedBy: "other-uid"` != `request.auth.uid`.
11. **Forged Client Timestamp**: Create/update with client-chosen past/future `updatedAt != request.time`.
12. **History Wipe / Collection Scrape**: Delete `/daily_visits/2026-12-20` or `list` `/store_banners`.
