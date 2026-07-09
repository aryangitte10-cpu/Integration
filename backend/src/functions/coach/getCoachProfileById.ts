import { APIGatewayProxyHandler } from 'aws-lambda';
import { CoachService } from '../../services/coach.service';
import { formatResponse, formatError } from '../../utils/api';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const coachId = event.pathParameters?.id;
    
    if (!coachId) {
      return formatResponse({
        success: false,
        error: 'Coach ID is required',
        statusCode: 400
      });
    }

    const profile = await CoachService.getCoachProfile(coachId);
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