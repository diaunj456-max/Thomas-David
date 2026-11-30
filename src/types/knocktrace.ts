export type UserRole = 'salesman' | 'manager' | 'admin';

export type AccountStatus = 'pending' | 'active' | 'deactivated' | 'deleted';

export type AuthMode = 'firebase' | 'demo';

export interface KnockTraceUser {
  uid: string;
  fullName: string;
  phone: string;
  email: string;
  role: UserRole;
  requestedRole: UserRole;
  status: AccountStatus;
  teamId?: string | null;
  managerId?: string | null;
  approvedBy?: string | null;
  deactivatedReason?: string | null;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string | null;
}

export interface AuditLogEntry {
  id: string;
  actorUid: string;
  actorRole: UserRole | 'system';
  action: string;
  targetId?: string | null;
  summary: string;
  createdAt: string;
}

export interface ServerHealthStatus {
  status: string;
  firebaseConfigured: boolean;
  setupCodeConfigured: boolean;
  bootstrapCodeClaimed: boolean;
  firstAdminClaimed: boolean;
  bootstrappedAdminEmail: string;
  serverTimeUtc: string;
}
