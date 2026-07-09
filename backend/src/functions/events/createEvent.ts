import { APIGatewayProxyHandler } from 'aws-lambda';
import { EventService } from '../../services/event.service';
import { formatResponse, formatError } from '../../utils/api';
import { z } from 'zod';

// Validation schema for time slots
const TimeSlotSchema = z.object({
  seats: z.number().min(1),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  date: z.string().datetime(),
});

// Validation schema for the request body
const CreateEventSchema = z.object({
  title: z.string().min(1),
  description: z.string(),
  location: z.string().min(1),
  categories: z.array(z.string()),
  pricePerSeat: z.number().min(0),
  timeSlots: z.array(TimeSlotSchema),
  galleryImages: z.array(z.string().url()),
  coverImage: z.string().url(),
  status: z.enum(['draft', 'published', 'cancelled']),
  coachId: z.string(),
  coachName: z.string(),
});

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    if (!event.body) {
      return formatResponse({
        success: false,
        error: 'Request body is required'
      });
    }

    // Parse and validate the request body
    const body = JSON.parse(event.body);
    const validatedData = CreateEventSchema.parse(body);

    // Get the user ID from the Cognito authorizer context
    const userId = event.requestContext.authorizer?.claims?.sub;
    if (!userId) {
      return formatResponse({
        success: false,
        error: 'Unauthorized'
      });
    }

    // Create the event
    const createdEvent = await EventService.createEvent({
      ...validatedData,
    });

    return formatResponse({
      success: true,
      data: createdEvent
    });
  } catch (error) {
    console.error('Error creating event:', error);

    if (error instanceof z.ZodError) {
      return formatResponse({
        success: false,
        error: 'Validation error',
        data: error.errors
      });
    }

    return formatError(error as Error);
  }
}; 