import { NextRequest } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { getDb } from '@/lib/db';
import {
  capabilityRestrictions,
  platformAdminRoles,
  scoutProfiles,
  sellerProfiles,
  sellerTeamMembers,
  users,
  verificationRecords,
} from '@/lib/db/schema';
import {
  ActiveRestrictionDTO,
  AuthorizationError,
  CapabilityCode,
  normalizeAdminRole,
  normalizeTeamRole,
  RestrictionScope,
  SELLER_TEAM_ROLE_PERMISSIONS,
  SubscriptionPlan,
  UserAuthContext,
} from '@/lib/auth/rbac';
import {
  normalizeAccountStatus,
  normalizeSellerStatus,
  normalizeSubscriptionStatus,
  normalizeVerificationStatus,
} from '@/lib/auth/transitions';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export interface SupabaseSessionIdentity {
  userId: string;
  email: string;
  emailConfirmedAt: string | null;
  phone: string | null;
  userMetadata: Record<string, unknown>;
  bearerJwt?: string;
}

// NS-ACC-002: Same-origin verification for state-changing authenticated requests
export function verifyMutationOrigin(req: NextRequest): boolean {
  const requestedWith = req.headers.get('x-requested-with');
  if (requestedWith === 'XMLHttpRequest' || requestedWith === 'NairaScout') {
    return true;
  }
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (!origin || !host) return true;
  try {
    const parsed = new URL(origin);
    return parsed.host === host;
  } catch {
    return false;
  }
}

// NS-ACC-002, NS-GOV-002, NS-ACC-017 & NS-AUT-005/007: Live PostgreSQL re-evaluation of account_status,
// seller_status, active seller_team_members.status, platform_admin_roles, capability_restrictions,
// last_reauthenticated_at, withdrawal_cooldown_until, and mfa_enabled on every request.
export async function loadDbAuthContext(userId: string): Promise<UserAuthContext | null> {
  const db = getDb();
  if (!db) return null;

  const userRows = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  const user = userRows[0];
  if (!user) return null;

  const adminRows = await db
    .select()
    .from(platformAdminRoles)
    .where(eq(platformAdminRoles.userId, userId))
    .limit(1);

  let activeRestrictions: ActiveRestrictionDTO[] = [];
  try {
    const restrictionRows = await db
      .select()
      .from(capabilityRestrictions)
      .where(
        and(
          eq(capabilityRestrictions.userId, userId),
          eq(capabilityRestrictions.status, 'ACTIVE')
        )
      );
    const now = Date.now();
    activeRestrictions = restrictionRows
      .filter((r) => {
        if (!r.expiresAt) return true;
        const expMs = r.expiresAt instanceof Date ? r.expiresAt.getTime() : new Date(r.expiresAt).getTime();
        return Number.isNaN(expMs) || expMs > now;
      })
      .map((r) => ({
        id: r.id,
        scope: r.scope as RestrictionScope,
        capabilityCode: r.capabilityCode as CapabilityCode,
        resourceId: r.resourceId ?? null,
        reason: r.reason,
        status: 'ACTIVE',
        imposedBy: r.imposedBy,
        expiresAt:
          r.expiresAt instanceof Date
            ? r.expiresAt.toISOString()
            : typeof r.expiresAt === 'string'
              ? r.expiresAt
              : null,
        createdAt:
          r.createdAt instanceof Date
            ? r.createdAt.toISOString()
            : typeof r.createdAt === 'string'
              ? r.createdAt
              : new Date().toISOString(),
      }));
  } catch {
    activeRestrictions = [];
  }

  const ownedSellerRows = await db
    .select()
    .from(sellerProfiles)
    .where(eq(sellerProfiles.ownerUserId, userId))
    .limit(1);

  let sellerCtx: UserAuthContext['seller'] = null;
  let targetSeller = ownedSellerRows[0];
  let teamMemberRecord: typeof sellerTeamMembers.$inferSelect | undefined;

  if (!targetSeller) {
    const memberRows = await db
      .select()
      .from(sellerTeamMembers)
      .where(eq(sellerTeamMembers.userId, userId));
    const activeMember = memberRows.find((m) => m.status === 'ACTIVE');
    if (activeMember) {
      teamMemberRecord = activeMember;
      const parentRows = await db
        .select()
        .from(sellerProfiles)
        .where(eq(sellerProfiles.id, activeMember.sellerProfileId))
        .limit(1);
      targetSeller = parentRows[0];
    }
  }

  if (targetSeller) {
    const verifRows = await db
      .select()
      .from(verificationRecords)
      .where(eq(verificationRecords.sellerProfileId, targetSeller.id));
    const sellerVerif = verifRows.find((v) => v.category === 'SELLER');

    const resolvedRole = teamMemberRecord
      ? normalizeTeamRole(teamMemberRecord.role)
      : 'BUSINESS_OWNER';
    const roleDefaults = SELLER_TEAM_ROLE_PERMISSIONS[resolvedRole];
    sellerCtx = {
      sellerProfileId: targetSeller.id,
      sellerType: targetSeller.sellerType,
      sellerClassification:
        (targetSeller.sellerClassification as 'INDIVIDUAL' | 'BUSINESS_NAME' | 'LLC') ||
        (targetSeller.sellerType === 'BUSINESS' ? 'BUSINESS_NAME' : 'INDIVIDUAL'),
      isStorePaused: Boolean(targetSeller.isStorePaused),
      sellerStatus: normalizeSellerStatus(targetSeller.sellerStatus),
      sellerVerificationStatus: normalizeVerificationStatus(sellerVerif?.status ?? 'NOT_STARTED'),
      subscriptionPlan: targetSeller.subscriptionPlan as SubscriptionPlan,
      subscriptionStatus: normalizeSubscriptionStatus(targetSeller.subscriptionStatus),
      role: resolvedRole,
      permissions: teamMemberRecord
        ? {
            canManageListings: Boolean(teamMemberRecord.permissions?.canManageListings),
            canManageOrders: Boolean(teamMemberRecord.permissions?.canManageOrders),
            canViewAnalytics: Boolean(teamMemberRecord.permissions?.canViewAnalytics),
            canViewFinancials: Boolean(
              teamMemberRecord.permissions?.canViewFinancials ?? roleDefaults.canViewFinancials
            ),
            canManageBilling: false,
            canManageTeam: Boolean(teamMemberRecord.permissions?.canManageTeam),
          }
        : {
            canManageListings: true,
            canManageOrders: true,
            canViewAnalytics: true,
            canViewFinancials: true,
            canManageBilling: true,
            canManageTeam: true,
          },
    };
  }

  await db.select().from(scoutProfiles).where(eq(scoutProfiles.userId, userId)).limit(1);

  return {
    userId: user.id,
    email: user.email,
    accountStatus: normalizeAccountStatus(user.accountStatus),
    lastReauthenticatedAt: user.lastReauthenticatedAt ?? null,
    withdrawalCooldownUntil: user.withdrawalCooldownUntil ?? null,
    mfaEnabled: Boolean(user.mfaEnabled),
    activeRestrictions,
    seller: sellerCtx,
    adminRole: normalizeAdminRole(adminRows[0]?.adminRole),
  };
}

// NS-ACC-001 & NS-AUT-002: Server-side Supabase Auth session verification
export async function extractSessionIdentityFromRequest(
  req?: NextRequest
): Promise<SupabaseSessionIdentity | null> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return null;
    }

    let bearerJwt: string | undefined;
    if (req) {
      const auth = req.headers.get('authorization');
      if (auth?.startsWith('Bearer ')) {
        bearerJwt = auth.slice(7).trim();
      }
    }

    const { data, error } = bearerJwt
      ? await supabase.auth.getUser(bearerJwt)
      : await supabase.auth.getUser();

    if (error || !data?.user || !data.user.email) {
      return null;
    }

    return {
      userId: data.user.id,
      email: data.user.email,
      emailConfirmedAt: data.user.email_confirmed_at ?? null,
      phone: data.user.phone?.trim() ? data.user.phone.trim() : null,
      userMetadata: (data.user.user_metadata as Record<string, unknown>) || {},
      bearerJwt,
    };
  } catch (err) {
    console.error('[extractSessionIdentityFromRequest] Failed:', err);
    return null;
  }
}

// NS-AUT-006: Mandatory Admin TOTP MFA (aal2) assurance check
export async function getAdminMfaAssurance(req?: NextRequest): Promise<{
  currentLevel: 'aal1' | 'aal2' | null;
  nextLevel: 'aal1' | 'aal2' | null;
  hasVerifiedTotp: boolean;
}> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return { currentLevel: null, nextLevel: null, hasVerifiedTotp: false };
    }

    let bearerJwt: string | undefined;
    if (req) {
      const auth = req.headers.get('authorization');
      if (auth?.startsWith('Bearer ')) {
        bearerJwt = auth.slice(7).trim();
      }
    }

    const [{ data: aalData }, { data: factorsData }] = await Promise.all([
      supabase.auth.mfa.getAuthenticatorAssuranceLevel(bearerJwt),
      supabase.auth.mfa.listFactors(),
    ]);

    const totpFactors = factorsData?.totp ?? [];
    const hasVerifiedTotp = totpFactors.some((f) => f.status === 'verified');

    return {
      currentLevel: (aalData?.currentLevel as 'aal1' | 'aal2' | null) ?? null,
      nextLevel: (aalData?.nextLevel as 'aal1' | 'aal2' | null) ?? null,
      hasVerifiedTotp,
    };
  } catch (err) {
    console.error('[getAdminMfaAssurance] Failed:', err);
    return { currentLevel: null, nextLevel: null, hasVerifiedTotp: false };
  }
}

export async function assertAdminAal2Session(req?: NextRequest): Promise<void> {
  const mfa = await getAdminMfaAssurance(req);
  if (mfa.currentLevel !== 'aal2') {
    throw new AuthorizationError(
      'Administrator TOTP Two-Factor Authentication (aal2) is required before accessing Admin Console endpoints.',
      403,
      'ADMIN_MFA_REQUIRED'
    );
  }
}
