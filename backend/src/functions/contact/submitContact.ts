import { APIGatewayProxyHandler } from 'aws-lambda';
import { ZodError } from 'zod';
import { contactFormSchema } from '../../utils/validation';
import { ContactService } from '../../services/contact.service';
import { formatResponse } from '../../utils/api';

/**
 * WO-05 — POST /api/contact
 *
 * Public (unauthenticated) contact-form endpoint. Validates payload with Zod,
 * forwards it to the configured GiveTastic team inbox via SES. Does not
 * persist anything (no CMS / DB — per WO-05 scope). Internal errors are
 * logged server-side but never leaked in the response body.
 */
export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    if (!event.body) {
      return formatResponse({
        success: false,
        error: 'Request body is required',
        statusCode: 400,
      });
    }

    let rawBody: unknown;
    try {
      rawBody = JSON.parse(event.body);
    } catch {
      return formatResponse({
        success: false,
        error: 'Invalid JSON payload',
        statusCode: 400,
      });
    }

    const parsed = contactFormSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return formatResponse({
        success: false,
        error: firstIssue?.message ?? 'Invalid contact form submission',
        statusCode: 400,
      });
    }

    const region = process.env.SES_REGION;
    const fromEmail = process.env.SES_FROM_EMAIL;
    const teamEmail = process.env.CONTACT_EMAIL;

    if (!region || !fromEmail || !teamEmail) {
      // Misconfiguration — log the specific cause internally, return a
      // generic message to the caller.
      console.error('Contact endpoint misconfigured', {
        hasRegion: Boolean(region),
        hasFromEmail: Boolean(fromEmail),
        hasTeamEmail: Boolean(teamEmail),
      });
      return formatResponse({
        success: false,
        error: 'Contact service temporarily unavailable',
        statusCode: 503,
      });
    }

    const service = new ContactService(region, fromEmail, teamEmail);

    try {
      await service.submit(parsed.data);
    } catch (sendError) {
      console.error('Failed to send contact-form email:', sendError);
      return formatResponse({
        success: false,
        error: 'Unable to deliver your message right now. Please try again later.',
        statusCode: 502,
      });
    }

    return formatResponse({
      success: true,
      data: { received: true },
      statusCode: 200,
    });
  } catch (error) {
    // Never surface internals.
    console.error('Unexpected contact handler error:', error);
    if (error instanceof ZodError) {
      return formatResponse({
        success: false,
        error: 'Invalid contact form submission',
        statusCode: 400,
      });
    }
    return formatResponse({
      success: false,
      error: 'Internal server error',
      statusCode: 500,
    });
  }
};
