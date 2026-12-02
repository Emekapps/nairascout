import { NextRequest, NextResponse } from 'next/server';
import {
  AuthorizationError,
  normalizeTeamRole,
  SELLER_TEAM_ROLE_PERMISSIONS,
} from '@/lib/auth/rbac';
import {
  extractSessionIdentityFromRequest,
  verifyMutationOrigin,
} from '@/lib/auth/session';
import {
  getNairaScoutSnapshot,
  manageSellerTeamForActor,
} from '@/lib/nairascout-store';

// NS-ACC-014 & NS-SEL-004: Business Seller team seat management (Sprawl plan, max 5 seats, 6 roles)
export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const identity = await extractSessionIdentityFromRequest(req);
  if (!identity) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const operation = String(body?.operation || '');

    if (operation === 'invite') {
      const normalizedRole = normalizeTeamRole(String(body.role || 'PRODUCT_MANAGER'));
      const defaults = SELLER_TEAM_ROLE_PERMISSIONS[normalizedRole];
      await manageSellerTeamForActor(identity.userId, {
        operation: 'invite',
        memberEmail: String(body.memberEmail || ''),
        role: normalizedRole,
        permissions: {
          canManageListings: Boolean(body.permissions?.canManageListings ?? defaults.canManageListings),
          canManageOrders: Boolean(body.permissions?.canManageOrders ?? defaults.canManageOrders),
          canViewAnalytics: Boolean(body.permissions?.canViewAnalytics ?? defaults.canViewAnalytics),
          canViewFinancials: Boolean(
            body.permissions?.canViewFinancials ?? defaults.canViewFinancials
          ),
          canManageBilling: false,
          canManageTeam: Boolean(body.permissions?.canManageTeam ?? defaults.canManageTeam),
        },
      });
    } else if (operation === 'revoke') {
      await manageSellerTeamForActor(identity.userId, {
        operation: 'revoke',
        memberId: String(body.memberId || ''),
      });
    } else if (operation === 'accept_invite' || operation === 'decline_invite') {
      await manageSellerTeamForActor(identity.userId, {
        operation,
        memberId: String(body.memberId || ''),
      });
    } else if (operation === 'update_permissions') {
      const normalizedRole = body.role
        ? normalizeTeamRole(String(body.role))
        : undefined;
      await manageSellerTeamForActor(identity.userId, {
        operation: 'update_permissions',
        memberId: String(body.memberId || ''),
        role: normalizedRole,
        permissions: body.permissions
          ? {
              canManageListings:
                body.permissions.canManageListings !== undefined
                  ? Boolean(body.permissions.canManageListings)
                  : undefined,
              canManageOrders:
                body.permissions.canManageOrders !== undefined
                  ? Boolean(body.permissions.canManageOrders)
                  : undefined,
              canViewAnalytics:
                body.permissions.canViewAnalytics !== undefined
                  ? Boolean(body.permissions.canViewAnalytics)
                  : undefined,
              canViewFinancials:
                body.permissions.canViewFinancials !== undefined
                  ? Boolean(body.permissions.canViewFinancials)
                  : undefined,
              canManageBilling: false,
              canManageTeam:
                body.permissions.canManageTeam !== undefined
                  ? Boolean(body.permissions.canManageTeam)
                  : undefined,
            }
          : undefined,
      });
    } else {
      return NextResponse.json({ error: 'Unknown team operation.' }, { status: 400 });
    }

    return NextResponse.json({
      ok: true,
      snapshot: await getNairaScoutSnapshot(identity.userId),
    });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Failed to update Seller team.' }, { status: 400 });
  }
}
