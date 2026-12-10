export interface ActiveSession {
  sessionId: string;
  userId: string;
  username: string;
  firstname?: string;
  lastname?: string;
  ip?: string;
  userAgent?: string;
  deviceModel?: string;
  connectedAt?: string;
  current?: boolean;
}
