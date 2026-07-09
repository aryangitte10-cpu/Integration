import { CognitoIdentityProviderClient, AdminUpdateUserAttributesCommand } from '@aws-sdk/client-cognito-identity-provider';

const cognitoClient = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION });

export const UserRoles = {
  USER: 'user',
  COACH: 'coach',
} as const;

export type UserRole = typeof UserRoles[keyof typeof UserRoles];

export function isCoach(role?: string): boolean {
  return role === UserRoles.COACH;
}

export function isUser(role?: string): boolean {
  return role === UserRoles.USER;
}

export function hasRole(role?: string): boolean {
  return Object.values(UserRoles).includes(role as UserRole);
}

export async function updateUserRole(username: string, role: UserRole) {
  const command = new AdminUpdateUserAttributesCommand({
    UserPoolId: process.env.COGNITO_USER_POOL_ID || '',
    Username: username,
    UserAttributes: [
      {
        // Cognito custom attributes MUST use the `custom:` prefix in the
        // AdminUpdateUserAttributes API. Matches the reader in
        // `src/utils/auth.ts` (`claims['custom:custom_role']`) and the writer
        // in `postConfirmation.ts`.
        Name: 'custom:custom_role',
        Value: role
      }
    ]
  });

  await cognitoClient.send(command);
} 