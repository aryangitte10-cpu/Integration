import { APIGatewayProxyHandler } from 'aws-lambda';
import { UserService } from '../../services/user.service';
import { formatResponse, formatError, formatPaginatedResponse } from '../../utils/api';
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

    const page = parseInt(event.queryStringParameters?.page || '1');
    const limit = parseInt(event.queryStringParameters?.limit || '10');

    const { registrations, total } = await UserService.getUserEvents(user.userId, page, limit);

    return formatResponse(formatPaginatedResponse(registrations, page, limit, total));
  } catch (error) {
    return formatError(error as Error);
  }
}; 