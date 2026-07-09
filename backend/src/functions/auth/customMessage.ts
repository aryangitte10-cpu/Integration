import { CustomMessageTriggerHandler } from 'aws-lambda';

/**
 * Cognito Custom Message trigger.
 *
 * Rewrites the sign-up and resend-code verification emails so that recipients
 * click a link on the ImpactBoard frontend instead of copy/pasting the raw
 * Cognito confirmation code.
 *
 * The link points at `${VERIFICATION_BASE_URL}/verify` (default:
 * https://impactboard.app) and carries the Cognito-generated `code` plus the
 * user's `email`. The frontend `/verify` page is expected to:
 *   1. Call `Auth.confirmSignUp(email, code)`
 *   2. Call `Auth.signIn(...)` with the credentials collected at signup
 *      (auto-login path — WO-01 Step 2), or
 *   3. Fall back to redirecting to `/login?verified=true` (WO-01 Step 3).
 *
 * This handler ONLY controls the email body/subject. It does not verify the
 * user; verification still happens via Cognito ConfirmSignUp from the client.
 *
 * Cognito placeholders available in this trigger:
 *   {####}     -> the verification code / temporary password
 *   {username} -> the Cognito username (email, since the pool uses email as
 *                 the username attribute)
 *
 * IMPORTANT: `response.emailMessage` MUST contain `{####}`, otherwise Cognito
 * rejects the response with `InvalidLambdaResponseException`.
 */
export const handler: CustomMessageTriggerHandler = async (event) => {
  const baseUrl = (
    process.env.VERIFICATION_BASE_URL || 'https://impactboard.app'
  ).replace(/\/+$/, '');

  const email = event.request.userAttributes.email || '{username}';
  const encodedEmail = encodeURIComponent(email);

  // {####} is substituted by Cognito at send time. We embed it literally in
  // both the URL and the plain-text fallback so users can either click the
  // link or paste the code manually if their mail client strips links.
  const verifyUrl = `${baseUrl}/verify?code={####}&email=${encodedEmail}`;

  switch (event.triggerSource) {
    case 'CustomMessage_SignUp':
    case 'CustomMessage_ResendCode': {
      event.response.emailSubject = 'Confirm your ImpactBoard account';
      event.response.emailMessage = `
        <p>Welcome to ImpactBoard!</p>
        <p>Please confirm your email address to finish creating your account:</p>
        <p><a href="${verifyUrl}">Verify my email</a></p>
        <p>If the button above does not work, copy and paste this link into your browser:</p>
        <p>${verifyUrl}</p>
        <p>Your verification code is: <strong>{####}</strong></p>
        <p>If you did not create an ImpactBoard account, you can safely ignore this email.</p>
      `;
      break;
    }
    case 'CustomMessage_ForgotPassword': {
      const resetUrl = `${baseUrl}/reset-password?code={####}&email=${encodedEmail}`;
      event.response.emailSubject = 'Reset your ImpactBoard password';
      event.response.emailMessage = `
        <p>We received a request to reset your ImpactBoard password.</p>
        <p><a href="${resetUrl}">Reset my password</a></p>
        <p>If the button above does not work, copy and paste this link into your browser:</p>
        <p>${resetUrl}</p>
        <p>Your reset code is: <strong>{####}</strong></p>
        <p>If you did not request a password reset, you can safely ignore this email.</p>
      `;
      break;
    }
    default:
      // Leave other trigger sources (admin create user, MFA, etc.) untouched
      // so Cognito falls back to the User Pool's default templates.
      break;
  }

  return event;
};
