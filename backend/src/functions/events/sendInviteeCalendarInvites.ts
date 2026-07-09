import { APIGatewayProxyHandler } from 'aws-lambda';
import { prisma } from '../../services/prisma';
import { getCognitoUser } from '../../utils/auth';
import { formatResponse, formatError } from '../../utils/api';
import { EventService } from '../../services/event.service';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const user = getCognitoUser(event);
    if (!user) {
      return formatResponse({
        success: false,
        error: 'Unauthorized',
        statusCode: 401
      });
    }

    const registrationId = event.pathParameters?.registrationId;

    if (!registrationId) {
      return formatResponse({
        success: false,
        error: 'Registration ID is required',
        statusCode: 400
      });
    }

    // Send calendar invites to invitees
    const result = await EventService.sendCalendarInviteToInvitees(
      registrationId,
      user.userId,
      process.env.SES_REGION!,
      process.env.SES_FROM_EMAIL!
    );

    return formatResponse({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Error sending calendar invites to invitees:', error);
    
    // Handle specific error cases
    if (error instanceof Error) {
      const errorMessage = error.message;
      if (errorMessage.includes('not found') || errorMessage.includes('Unauthorized')) {
        return formatResponse({
          success: false,
          error: errorMessage,
          statusCode: 404
        });
      }
      if (errorMessage.includes('No invitees')) {
        return formatResponse({
          success: false,
          error: errorMessage,
          statusCode: 400
        });
      }
    }

    return formatError(error as Error);
  }
};
