# Security Specification — PoE2 Czarodziejka Kompendium

## 1. Data Invariants
- Every user profile, saved build, progress record, and DPS benchmark is strictly owned by its authenticated, email-verified user (`request.auth.uid == userId`).
- No PII (email, phone, address) is stored inside Firestore documents.
- `ownerId` and `createdAt` are immutable after document creation.
- Timestamps (`createdAt`, `updatedAt`) must equal `request.time`.
- All path IDs match `^[a-zA-Z0-9_\-]+$` with length <= 128.
- All list fields (`checkedIds`) are strictly bounded (`<= 24` items) and type-checked.

## 2. Adversarial Test Matrix (Dirty Dozen)
1. Unauthenticated read of `/users/u1/builds/b1` -> DENIED.
2. Authenticated user `u2` reads `/users/u1/builds/b1` -> DENIED.
3. Authenticated user `u1` with `email_verified: false` creates `/users/u1/builds/b1` -> DENIED.
4. User `u1` creates build with spoofed `ownerId: "u2"` -> DENIED.
5. User `u1` creates build with extra shadow field `{ isAdmin: true }` -> DENIED.
6. User `u1` creates build with invalid route `{ route: "chaos" }` -> DENIED.
7. User `u1` creates build with level `120` (out of 1..100 range) -> DENIED.
8. User `u1` creates build with oversized name (500 chars) -> DENIED.
9. User `u1` creates build with fake past `createdAt` timestamp -> DENIED.
10. User `u1` updates build trying to change immutable `ownerId` or `createdAt` -> DENIED.
11. User `u1` updates build with invalid `affectedKeys` (`extraField`) -> DENIED.
12. User `u1` submits `checkedIds` array with 100 entries or non-string first element -> DENIED.
