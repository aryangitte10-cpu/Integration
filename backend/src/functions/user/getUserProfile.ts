import { APIGatewayProxyHandler } from 'aws-lambda';
import { UserService } from '../../services/user.service';
  import { formatResponse, formatError } from '../../utils/api';
  import { getCognitoUser } from '../../utils/auth';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    // Authenticate user
    const user = getCognitoUser(event);
    if (!user) {
      return {
        statusCode: 401,
        body: JSON.stringify({ message: 'Unauthorized' }),
      };
    }

    const profile = await UserService.getUserProfile(user.userId);
    if (!profile) {
      return formatResponse({
        success: false,
        error: 'User profile not found',
      });
    }

    return formatResponse({
      success: true,
      data: profile,
    });
  } catch (error) {
    return formatError(error as Error);
  }
}; 