import { APIGatewayProxyHandler } from 'aws-lambda';
import { CoachService } from '../../services/coach.service';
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

    const profile = await CoachService.getCoachProfile(user.userId);
    if (!profile) {
      return formatResponse({
        success: false,
        error: 'Coach profile not found',
        statusCode: 404
      });
    }

    return formatResponse({
      success: true,
      data: profile
    });
  } catch (error) {
    return formatError(error as Error);
  }
}; 