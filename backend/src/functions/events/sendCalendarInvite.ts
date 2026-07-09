import { APIGatewayProxyHandler } from 'aws-lambda';
import { prisma } from '../../services/prisma';
import { getCognitoUser } from '../../utils/auth';
import { formatResponse, formatError } from '../../utils/api';
import { EmailService } from '../../services/email.service';
import { CalendarEvent } from '../../services/calendar.service';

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

    const eventId = event.pathParameters?.eventId;
    const body = event.body ? JSON.parse(event.body) : {};
    const { timeSlotId, recipientEmails } = body;

    if (!eventId || !timeSlotId) {
      return formatResponse({
        success: false,
        error: 'Event ID and time slot ID are required',
        statusCode: 400
      });
    }

    if (!recipientEmails || !Array.isArray(recipientEmails) || recipientEmails.length === 0) {
      return formatResponse({
        success: false,
        error: 'Recipient emails are required',
        statusCode: 400
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const invalidEmails = recipientEmails.filter(email => !emailRegex.test(email));
    if (invalidEmails.length > 0) {
      return formatResponse({
        success: false,
        error: `Invalid email addresses: ${invalidEmails.join(', ')}`,
        statusCode: 400
      });
    }

    // Fetch event and time slot details
    const eventData = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        timeSlots: {
          where: { id: timeSlotId }
        },
        coach: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    if (!eventData) {
      return formatResponse({
        success: false,
        error: 'Event not found',
        statusCode: 404
      });
    }

    const timeSlot = eventData.timeSlots[0];
    if (!timeSlot) {
      return formatResponse({
        success: false,
        error: 'Time slot not found',
        statusCode: 404
      });
    }

    // Check if user is authorized to send invites for this event
    // Only the coach who created the event can send invites
    if (eventData.coachId !== user.userId) {
      return formatResponse({
        success: false,
        error: 'Unauthorized to send invites for this event',
        statusCode: 403
      });
    }

    // Create calendar event object
    const calendarEvent: CalendarEvent = {
      id: eventData.id,
      title: eventData.title,
      description: eventData.description,
      location: eventData.location,
      startTime: timeSlot.startTime,
      endTime: timeSlot.endTime,
      organizer: {
        name: eventData.coach.name,
        email: eventData.coach.email
      },
      attendees: recipientEmails.map(email => ({ email }))
    };

    // Initialize email service
    const emailService = new EmailService(
      process.env.SES_REGION!,
      process.env.SES_FROM_EMAIL!
    );

    // Send calendar invites
    await emailService.sendCalendarInvite(calendarEvent, recipientEmails);

    // Log the invite sending for audit purposes
    console.log(`Calendar invites sent for event ${eventId} to ${recipientEmails.length} recipients`);

    return formatResponse({
      success: true,
      data: {
        message: 'Calendar invites sent successfully',
        recipients: recipientEmails.length,
        eventId,
        timeSlotId
      }
    });

  } catch (error) {
    console.error('Error sending calendar invites:', error);
    
    // Handle specific error cases
    if (error instanceof Error) {
      const errorMessage = error.message;
      if (errorMessage.includes('Invalid email') || errorMessage.includes('email')) {
        return formatResponse({
          success: false,
          error: errorMessage,
          statusCode: 400
        });
      }
      if (errorMessage.includes('Unauthorized') || errorMessage.includes('not found')) {
        return formatResponse({
          success: false,
          error: errorMessage,
          statusCode: 404
        });
      }
    }

    return formatError(error as Error);
  }
};
