# Security Specification — معلّمي (Teacher Ads Directory)

## 1. Data Invariants
1. Regular visitors (authenticated or anonymous) may **read/list** `/teachers/{teacherId}` and **get** `/settings/public` only.
2. Only a verified developer admin (`request.auth.token.email == 'r27002616@gmail.com' && request.auth.token.email_verified == true`, or a UID in `/admins/{uid}`) may create, update, or delete `/teachers/{teacherId}` or write `/settings/public`.
3. Every `teacherId` and `settingId` must satisfy `isValidId()` (`^[a-zA-Z0-9_\-]+$`, length <= 128).
4. `authorUid` on `/teachers/{teacherId}` must match `request.auth.uid` on create and remain immutable on update.
5. `createdAt` must equal `request.time` on create and remain immutable on update; `updatedAt` must equal `request.time` on create and update.
6. Every string field has strict `minLength`/`maxLength` boundaries, `age` is strictly an integer between 22 and 70, `lessonType` is strictly one of `['أونلاين', 'حضوري', 'أونلاين وحضوري']`, and `phone` matches `^\+?[0-9]{8,18}$`.
7. No shadow/ghost fields are permitted on create (`hasAll` + `hasOnly`) or update (`affectedKeys().hasOnly(...)`).
8. `/admins/{adminUid}` cannot be self-created or modified by clients; reads are restricted to the verified owner/admin only.

## 2. Dirty Dozen Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. Unauthenticated `create` on `/teachers/t1`.
2. Signed-in non-admin user `create` on `/teachers/t2`.
3. Spoofed admin email with `email_verified: false` creating `/teachers/t3`.
4. Non-admin `update` changing `phone` on `/teachers/t1`.
5. Non-admin `delete` on `/teachers/t1`.
6. Admin `create` with shadow field `{ ..., isFeatured: true }`.
7. Admin `create` with invalid `lessonType: "عن بعد"` (outside enum).
8. Admin `create` with `age: 15` or `age: "30"` (out of bounds / wrong type).
9. Admin `create` with invalid `phone: "javascript:alert(1)"`.
10. Admin `create` with spoofed `authorUid: "someone-else"`.
11. Admin `update` mutating immutable `createdAt` or `authorUid`.
12. Anyone attempting to `write` `/admins/{theirUid}` to escalate privileges.
