import { APIGatewayProxyHandler } from 'aws-lambda';
import { EventService } from '../../services/event.service';
import { formatResponse, formatError } from '../../utils/api';
import { getCognitoUser } from '../../utils/auth';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    // Authenticate user
    const user = getCognitoUser(event);
    if (!user) {
      return formatResponse({
        success: false,
        error: 'Unauthorized',
        statusCode: 401
      });
    }

    const registrationId = event.pathParameters?.id;
    if (!registrationId) {
      return formatResponse({
        success: false,
        error: 'Registration ID is required',
        statusCode: 400
      });
    }

    const confirmation = await EventService.getConfirmationDetails(registrationId, user.userId);

    return formatResponse({
      success: true,
      data: confirmation
    });
  } catch (error) {
    console.error('Error getting confirmation:', error);
    
    if (error instanceof Error) {
      const errorMessage = error.message;
      if (
        errorMessage.includes('Registration not found') ||
        errorMessage.includes('Unauthorized to view this confirmation')
      ) {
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