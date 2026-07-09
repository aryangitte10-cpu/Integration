import { APIGatewayProxyHandler } from 'aws-lambda';
import { EventService } from '../../services/event.service';
import { formatResponse, formatError } from '../../utils/api';
import { removeInviteeEmailSchema } from '../../utils/validation';
import { getCognitoUser } from '../../utils/auth';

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

    if (!event.body) {
      return formatResponse({
        success: false,
        error: 'Request body is required',
        statusCode: 400
      });
    }

    const body = JSON.parse(event.body);
    const validatedData = removeInviteeEmailSchema.parse(body);

    const updatedRegistration = await EventService.removeInviteeEmail(
      registrationId,
      user.userId,
      validatedData.email
    );

    return formatResponse({
      success: true,
      data: updatedRegistration,
      statusCode: 200
    });
  } catch (error) {
    console.error('Error removing invitee email:', error);
    return formatError(error as Error);
  }
}; 