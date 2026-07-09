import { APIGatewayProxyEvent } from 'aws-lambda';
import { prisma } from '../services/prisma';

interface CognitoUser {
  userId: string;
  email: string;
  name?: string;
  role?: string;
  // Add other claims as needed
}

/**
 * Fire-and-forget update of `User.lastActivityAt`.
 *
 * Called by `getCognitoUser` for every authenticated request so that any
 * Lambda touching the auth util contributes activity tracking (WO-02) without
 * needing to change every handler signature or introduce a new middleware
 * framework. Failures are logged but never bubble to the caller — activity
 * tracking must not break request handling.
 */
function touchLastActivity(userId: string): void {
  void prisma.user
    .update({
      where: { id: userId },
      data: { lastActivityAt: new Date() },
    })
    .catch((err) => {
      // Row may not exist yet (postConfirmation runs asynchronously); ignore.
      console.warn('touchLastActivity failed for', userId, err?.message);
    });
}

export function getCognitoUser(event: APIGatewayProxyEvent): CognitoUser | null {
  try {
    const claims = event.requestContext.authorizer?.claims;
    if (!claims) {
      return null;
    }

    const user: CognitoUser = {
      userId: claims.sub,
      email: claims.email,
      name: claims.name,
      // Cognito custom attribute is `custom:custom_role` (written by
      // `postConfirmation`, `updateUserRole` in `src/utils/roles.ts`, and by
      // the signup form). Read the same attribute here so JWT-based role
      // checks (e.g. `isCoach(caller.role)` in `markAttendance`) resolve
      // consistently across the codebase.
      role: claims['custom:custom_role'] || 'user',
    };

    // WO-02: automatic lastActivityAt update on every authenticated call.
    touchLastActivity(user.userId);

    return user;
  } catch (error) {
    console.error('Error getting Cognito user:', error);
    return null;
  }
}
