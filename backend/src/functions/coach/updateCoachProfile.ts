import { APIGatewayProxyHandler } from 'aws-lambda';
import { CoachService } from '../../services/coach.service';
import { formatResponse, formatError } from '../../utils/api';
import { getCognitoUser } from '../../utils/auth';
import { z } from 'zod';

// Validation schema for the request body.
// WO-04: coaches may manually edit German translations. Empty string is
// allowed and treated as "clear the field" (service normalises to null).
const UpdateCoachProfileSchema = z.object({
  tagline: z.string().min(1).optional(),
  taglineDe: z.string().optional().nullable(),
  areasOfExpertise: z.array(z.string()).optional(),
  certifications: z.array(z.string()).optional(),
  description: z.string().min(1).optional(),
  descriptionDe: z.string().optional().nullable()
});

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

    if (!event.body) {
      return formatResponse({
        success: false,
        error: 'Request body is required',
        statusCode: 400
      });
    }

    // Parse and validate the request body
    const body = JSON.parse(event.body);
    const validatedData = UpdateCoachProfileSchema.parse(body);

    // Update the coach profile
    const updatedProfile = await CoachService.updateCoachProfile(user.userId, validatedData);

    return formatResponse({
      success: true,
      data: updatedProfile
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return formatResponse({
        success: false,
        error: 'Validation error',
        data: error.errors,
        statusCode: 400
      });
    }

    return formatError(error as Error);
  }
}; 