import { APIGatewayProxyHandler } from 'aws-lambda';
import { EventService } from '../../services/event.service';
import { formatResponse, formatError } from '../../utils/api';
import { addInviteeEmailSchema } from '../../utils/validation';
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
    const validatedData = addInviteeEmailSchema.parse(body);
    const { sendCalendarInvite = true } = body;

    const updatedRegistration = await EventService.addInviteeEmail(
      registrationId,
      user.userId,
      validatedData.email,
      sendCalendarInvite
    );

    return formatResponse({
      success: true,
      data: updatedRegistration,
      statusCode: 200
    });
  } catch (error) {
    console.error('Error adding invitee email:', error);
    return formatError(error as Error);
  }
}; 