import { APIGatewayProxyHandler } from 'aws-lambda';
import { prisma } from '../../services/prisma';
import { getCognitoUser } from '../../utils/auth';
import { AlgoliaService } from '../../services/algolia.service';
import { EmailService } from '../../services/email.service';
import { CalendarEvent } from '../../services/calendar.service';
import { formatResponse, formatError } from '../../utils/api';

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
    const { timeSlotId, slotCount = 1, sendCalendarInvite = true } = body;

    if (!eventId || !timeSlotId) {
      return formatResponse({
        success: false,
        error: 'Event ID and time slot ID are required',
        statusCode: 400
      });
    }

    // Handle registration in a transaction
    const registration = await prisma.$transaction(async (tx) => {
      // Check if the time slot exists and has enough capacity
      const timeSlot = await tx.timeSlot.findUnique({
        where: { id: timeSlotId },
        select: {
          id: true,
          availableSeats: true,
          isAvailable: true,
          eventId: true,
        },
      });

      if (!timeSlot) {
        throw new Error('Time slot not found');
      }

      if (!timeSlot.isAvailable) {
        throw new Error('Time slot is not available for booking');
      }

      if (timeSlot.availableSeats < slotCount) {
        throw new Error(`Not enough seats available. Requested: ${slotCount}, Available: ${timeSlot.availableSeats}`);
      }

      if (timeSlot.eventId !== eventId) {
        throw new Error('Time slot does not belong to the specified event');
      }

      // Create the registration
      const newRegistration = await tx.eventRegistration.create({
        data: {
          userId: user.userId,
          timeSlotId: timeSlotId,
          registrationCount: slotCount,
        },
      });

      // Update the time slot's available seats and availability status
      const updatedAvailableSeats = timeSlot.availableSeats - slotCount;
      await tx.timeSlot.update({
        where: { id: timeSlotId },
        data: {
          availableSeats: updatedAvailableSeats,
          isAvailable: updatedAvailableSeats > 0,
        },
      });

      return newRegistration;
    });

    // After successful registration, update Algolia index
    try {
      // Fetch the updated event data with all necessary information
      const eventData = await prisma.event.findUnique({
        where: { id: eventId },
        include: {
          timeSlots: true,
          coach: {
            select: {
              name: true
            }
          }
        }
      });

      if (eventData && eventData.coach) {
        await AlgoliaService.indexEvent({
          id: eventData.id,
          title: eventData.title,
          description: eventData.description,
          location: eventData.location,
          eventTypes: eventData.eventTypes,
          pricePerSeat: eventData.pricePerSeat,
          coverImage: eventData.coverImage || undefined,
          galleryImages: eventData.galleryImages,
          timeSlots: eventData.timeSlots,
          coachName: eventData.coach.name
        });
      }
    } catch (algoliaError) {
      // Log the error but don't fail the registration
      console.error('Error updating Algolia index:', algoliaError);
    }

    // Send calendar invite if requested and user has email
    if (sendCalendarInvite && user.email) {
      try {
        // Fetch user details to get email
        const userDetails = await prisma.user.findUnique({
          where: { id: user.userId },
          select: { email: true, name: true }
        });

        if (userDetails?.email) {
          // Fetch event details for calendar invite
          const eventForInvite = await prisma.event.findUnique({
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

          if (eventForInvite && eventForInvite.timeSlots.length > 0) {
            const timeSlot = eventForInvite.timeSlots[0];
            
            const calendarEvent: CalendarEvent = {
              id: eventForInvite.id,
              title: eventForInvite.title,
              description: eventForInvite.description,
              location: eventForInvite.location,
              startTime: timeSlot.startTime,
              endTime: timeSlot.endTime,
              organizer: {
                name: eventForInvite.coach.name,
                email: eventForInvite.coach.email
              },
              attendees: [
                { 
                  email: userDetails.email,
                  name: userDetails.name || undefined
                }
              ]
            };

            // Initialize email service
            const emailService = new EmailService(
              process.env.SES_REGION!,
              process.env.SES_FROM_EMAIL!
            );

            // Send calendar invite
            await emailService.sendCalendarInvite(calendarEvent, [userDetails.email]);
            console.log(`Calendar invite sent to ${userDetails.email} for event ${eventId}`);
          }
        }
      } catch (emailError) {
        // Log the error but don't fail the registration
        console.error('Error sending calendar invite:', emailError);
      }
    }

    return formatResponse({
      success: true,
      data: registration
    });
  } catch (error) {
    console.error('Error:', error);
    
    // Handle specific error cases
    if (error instanceof Error) {
      const errorMessage = error.message;
      if (
        errorMessage.includes('Not enough seats') ||
        errorMessage.includes('Time slot is not available') ||
        errorMessage.includes('Time slot not found') ||
        errorMessage.includes('Time slot does not belong')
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