# Firestore Security Specification

## Data Invariants
1. Public catalog collections (`puppies`, `gallery`, `parents`, `siteContent`) are readable by visitors without exposing PII, while writes are restricted exclusively to verified administrators (`isAdmin()`).
2. A genuine (non-demonstration) puppy cannot be set to `status == 'Available'` unless `complianceVerified == true`, `microchipNumber` is a valid 15-digit number, and `sourceNumber` is a valid Victorian Pet Exchange Register source number.
3. Visitor `enquiries` contain PII (`fullName`, `email`, `phone`, `suburbOrState`) and are strictly write-once (`create` only) for public visitors with `status` forced to `'new'` and `adminNotes` forced to `''`. Only verified administrators may `get`, `list`, `update` (`status`, `adminNotes`, `updatedAt`), or `delete` enquiries.
4. `testimonials` only expose `published == true` documents to public `get` and `list` queries; unpublished testimonials are accessible only to verified administrators.
5. Every document ID must match `^[a-zA-Z0-9_-]+$` (`<= 128` chars), every string has an explicit `.size()` bound, timestamps must match `request.time` on creation/update, and `createdAt` is immutable after creation.

## Dirty Dozen Adversarial Payloads
1. Unauthenticated `create` on `/puppies/p1` -> `PERMISSION_DENIED`
2. Authenticated non-admin `update` on `/puppies/p1` -> `PERMISSION_DENIED`
3. Admin `create` on `/puppies/p1` with `isDemonstration: false`, `status: 'Available'`, and missing 15-digit `microchipNumber` -> `PERMISSION_DENIED`
4. Admin `create` on `/puppies/p1` with ghost field `extraAdminFlag: true` -> `PERMISSION_DENIED`
5. Public `get` or `list` on `/enquiries` -> `PERMISSION_DENIED`
6. Public `create` on `/enquiries/e1` with `status: 'replied'` -> `PERMISSION_DENIED`
7. Public `create` on `/enquiries/e1` with `adminNotes: 'spoofed'` -> `PERMISSION_DENIED`
8. Public `create` on `/enquiries/e1` with client-forged `createdAt` timestamp -> `PERMISSION_DENIED`
9. Authenticated non-admin `list` on `/testimonials` without `published == true` -> `PERMISSION_DENIED`
10. Unverified email admin token (`email_verified: false`) attempting `create` on `/gallery/g1` -> `PERMISSION_DENIED`
11. Resource poisoning with oversized 200-char ID on `/enquiries/<200 chars>` -> `PERMISSION_DENIED`
12. Non-admin `create` on `/admins/hackerUid` attempting privilege escalation -> `PERMISSION_DENIED`
