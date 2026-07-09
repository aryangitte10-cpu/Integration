import { APIGatewayProxyHandler } from 'aws-lambda';
import { EventService } from '../../services/event.service';
import { z } from 'zod';
import { formatResponse, formatError } from '../../utils/api';

// Validation schema for time slots
const timeSlotSchema = z.object({
  id: z.string().optional(),
  seats: z.number().min(1),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  date: z.string().datetime()
});

// Validation schema for the update event request
const updateEventSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  location: z.string().optional(),
  categories: z.array(z.string()).optional(),
  pricePerSeat: z.number().min(0).optional(),
  status: z.string().optional(),
  coverImage: z.string().optional(),
  galleryImages: z.array(z.string()).optional(),
  timeSlots: z.array(timeSlotSchema).optional()
});

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const eventId = event.pathParameters?.eventId;
    if (!eventId) {
      return formatResponse({
        success: false,
        error: 'Event ID is required',
        statusCode: 400
      });
    }

    // Get the user ID from the Cognito authorizer context
    const coachId = event.requestContext.authorizer?.claims?.sub;
    if (!coachId) {
      return formatResponse({
        success: false,
        error: 'Unauthorized',
        statusCode: 401
      });
    }

    const body = JSON.parse(event.body || '{}');
    
    // Validate request body against schema
    const validatedData = updateEventSchema.parse(body);

    // Update the event (coachId is now required)
    const updatedEvent = await EventService.updateEvent(eventId, coachId, validatedData);

    return formatResponse({
      success: true,
      data: updatedEvent,
      statusCode: 200
    });
  } catch (error) {
    console.error('Error updating event:', error);

    if (error instanceof z.ZodError) {
      return formatResponse({
        success: false,
        error: `Invalid request data: ${error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')}`,
        statusCode: 400
      });
    }

    if (error instanceof Error) {
      // Handle specific error cases
      if (error.message === 'Event not found') {
        return formatResponse({
          success: false,
          error: error.message,
          statusCode: 404
        });
      }
      if (error.message.includes('Unauthorized')) {
        return formatResponse({
          success: false,
          error: error.message,
          statusCode: 403
        });
      }
      if (error.message.includes('Cannot delete time slot') || error.message.includes('Cannot reduce total seats')) {
        return formatResponse({
          success: false,
          error: error.message,
          statusCode: 400
        });
      }
      if (error.message.includes('not found')) {
        return formatResponse({
          success: false,
          error: error.message,
          statusCode: 404
        });
      }

      return formatResponse({
        success: false,
        error: error.message || 'Error updating event',
        statusCode: 500
      });
    }

    return formatResponse({
      success: false,
      error: 'Internal server error',
      statusCode: 500
    });
  }
}; 