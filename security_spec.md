# KnockTrace Firestore Security Specification

## 1. Data Invariants
1. **No Self-Assigned Privileges**: A user registering via client SDK can only create `/users/{uid}` with `status: "pending"` and `role: "salesman"` (lowest privilege), unless they are the verified bootstrapped project owner (`diaunj456@gmail.com` with `email_verified == true`) completing first-admin setup.
2. **Role & Status Immutability for Non-Admins**: Users can only update `fullName`, `phone`, and `updatedAt` on their own `/users/{uid}` document; `role`, `status`, `teamId`, `managerId`, `approvedBy`, `approvedAt`, and `deactivatedReason` are strictly Admin-only.
3. **Deactivated Users Blocked**: Non-admin operational reads/writes require `isActiveUser()`, which verifies the user's status is `"active"` (not `"pending"`, `"deactivated"`, or `"deleted"`).
4. **Team Scoping for Managers**: Managers can only read data belonging to their assigned `teamId` and cannot modify other teams, assign roles, or create Admins.
5. **Salesman Data Isolation**: Salesmen can only read and create their own shifts, locationPoints, breaks, trackingEvents, visits, applications, applicationDocuments, and diaryEntries (`userId == request.auth.uid`). They cannot see other salesmen's PII or manager-internal scoring rules (`settings`).
6. **Immutable Append-Only Audit Logs**: `auditLogs` can only be created with `actorUid == request.auth.uid` and `createdAt == request.time`. `update` and `delete` are unconditionally `false`, even for Admins.
7. **Temporal Integrity & ID Hardening**: Document IDs must match `^[a-zA-Z0-9_-]+$` (max 128 chars). Server timestamps (`request.time`) are enforced on `createdAt`/`updatedAt`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Privilege Escalation Create**: `POST /users/{uid}` with `{ role: "admin", status: "active" }` by non-owner -> `PERMISSION_DENIED`.
2. **Role Self-Promotion Update**: `PATCH /users/{uid}` changing `role` from `"salesman"` to `"manager"` -> `PERMISSION_DENIED`.
3. **Status Self-Activation Update**: `PATCH /users/{uid}` changing `status` from `"pending"` to `"active"` -> `PERMISSION_DENIED`.
4. **Ghost Field Shadow Write**: `POST /users/{uid}` including unexpected field `{ isSuperUser: true }` -> `PERMISSION_DENIED`.
5. **Unverified Email Spoofing**: Request with matching admin email where `request.auth.token.email_verified == false` -> `PERMISSION_DENIED`.
6. **Cross-User PII Read**: Salesman A calling `get(/users/salesmanB)` -> `PERMISSION_DENIED`.
7. **Blanket User List Scrape**: Non-admin querying `/users` without matching `uid` or `teamId` filter -> `PERMISSION_DENIED`.
8. **Cross-Team Manager Read**: Manager of `team-1` reading a visit with `teamId: "team-2"` -> `PERMISSION_DENIED`.
9. **Deactivated Account Write**: Deactivated user (`status: "deactivated"`) attempting `POST /visits/{id}` -> `PERMISSION_DENIED`.
10. **Audit Log Tampering**: Admin attempting `PATCH` or `DELETE` on `/auditLogs/{logId}` -> `PERMISSION_DENIED`.
11. **Path ID Poisoning**: Creating `/visits/invalid..id/..1500chars` -> `PERMISSION_DENIED`.
12. **Client Timestamp Forgery**: Creating `/auditLogs/{id}` with backdated `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
