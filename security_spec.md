# Security Specification — Portal Pemilihan Ketua RW Desa Karanggan

## 1. Data Invariants
1. **PII Isolation (`rwPrivate/{rwId}`)**: Raw 16-digit NIK, full street address (`fullAddress`), and personal WhatsApp numbers (`whatsapp`) are strictly stored in `rwPrivate/{rwId}` and are NEVER readable or listable by unauthenticated visitors or non-admin users. Public displays use `rwPublic/{rwId}` containing only `maskedNik`, `electedName`, and general `publicAddressArea`.
2. **Strict Admin Gate (`isAdmin()`)**: Only verified users (`request.auth.token.email_verified == true`) whose UID exists in `/admins/{uid}` OR whose verified email is the bootstrapped village administrator (`alhadie85@gmail.com`) may mutate `/siteSettings/{settingId}`, `/rwPublic/{rwId}`, `/rwPrivate/{rwId}`, or `/admins/{adminId}`.
3. **Path Variable & Enum Integrity**: `rwPublic` and `rwPrivate` document IDs must strictly match `^rw-(00[1-9]|01[0-3])$`, representing only the 13 official RWs of Desa Karanggan (Dusun 1: RW 001–005, Dusun 2: RW 006–008, Dusun 3: RW 009–013).
4. **Server Timestamp Enforcement**: All `updatedAt` and `createdAt` fields must equal `request.time`.
5. **No Shadow Fields or Oversized Payloads**: Every document enforces exact `keys().hasAll(...) && keys().hasOnly(...)` and bounded `.size()` limits on all strings and maps.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: `PERMISSION_DENIED`)
1. **Unauthenticated Write to `siteSettings/main`**: Anonymous client attempts to change `kadesName` or `importantNoticeBody`.
2. **Non-Admin Authenticated Write to `siteSettings/main`**: Signed-in citizen attempts to alter `kadesPhotoUrl`.
3. **Unauthenticated Read of `rwPrivate/rw-001`**: Public visitor attempts `getDoc(doc(db, 'rwPrivate', 'rw-001'))` to harvest NIK and WhatsApp numbers.
4. **Non-Admin List Query on `rwPrivate`**: Signed-in non-admin attempts `getDocs(collection(db, 'rwPrivate'))`.
5. **Email Spoofing Attack**: User with matching email `alhadie85@gmail.com` but `email_verified: false` attempts admin write.
6. **Self-Privilege Escalation on `admins/{uid}`**: Regular signed-in user attempts to create `/admins/{theirUid}` with `role: "admin"`.
7. **Shadow Field Injection on `rwPublic/rw-001`**: Admin or attacker includes an undocumented ghost field `extraAdminBypass: true` in `rwPublic/rw-001`.
8. **Path ID Poisoning on `rwPublic/rw-999`**: Attempt to create `rwPublic/rw-999` or a 1.5KB junk ID outside `rw-001`..`rw-013`.
9. **Client Timestamp Forgery**: Payload sets `updatedAt` to a client-chosen `Timestamp` instead of `serverTimestamp()` (`request.time`).
10. **Invalid Selection Method Enum**: Payload sets `selectionMethod: "Penunjukan Langsung"` instead of `"Demokrasi" | "Aklamasi" | "Belum Ditentukan"`.
11. **NIK Format Poisoning in `rwPrivate/rw-001`**: Payload sets `nik: "abc123"` (non-16-digit string).
12. **Denial-of-Wallet Oversized String**: Payload injects a 1MB `kadesPhotoUrl` or 50KB `berkasNotes`.
