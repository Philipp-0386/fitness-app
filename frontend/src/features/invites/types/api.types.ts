/** Mirrors the backend InviteUseResponse record. Username is null for a deleted account. */
export type InviteUse = {
  username: string | null;
  usedAt: string;
};

/** Mirrors the backend InviteResponse record. */
export type Invite = {
  id: number;
  code: string;
  label: string | null;
  maxUses: number;
  expiresAt: string;
  createdAt: string;
  status: 'OPEN' | 'USED_UP' | 'EXPIRED';
  uses: InviteUse[];
};

/** Mirrors the backend InviteCreateRequest record. */
export type CreateInvitePayload = {
  label: string | null;
  maxUses: number;
  validForHours: number;
};
