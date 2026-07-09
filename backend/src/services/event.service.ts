import { prisma } from './prisma';
import { EventFilters, EventSearchParams, Confirmation } from '../types/api';
import { Event, TimeSlot, EventRegistration, EventType, Prisma, User } from '@prisma/client';
import { AlgoliaService } from './algolia.service';
import { EmailService } from './email.service';
import { CalendarEvent } from './calendar.service';
import { TranslationService } from './translation.service';

export class EventService {
  static async getEvents(filters: EventFilters) {
    const { page = 1 } = filters;
    let { limit = 10 } = filters;
    const offset = (page - 1) * limit;

    // WO-03: public listings only show VISIBLE events.
    const where: any = { visibility: 'VISIBLE' };

    
    if (filters.upcoming) {
      where.timeSlots = {
        some: {
          startTime: {
            gte: new Date(),
            lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Next 30 days
          },
        },
      };
    }

    if (filters.featured) {
      limit = 3; // Only return 3 featured events
      // Add your featured logic here
    }

    if (filters.popular) {
      // Add your popularity logic here
    }

    if (filters.eventTypes && filters.eventTypes.length > 0) {
      where.eventTypes = {
        hasSome: filters.eventTypes
      };
    }

    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,
        include: {
          timeSlots: true,
          // coach: true,  
        },
        skip: offset,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.event.count({ where }),
    ]);

    return { events, total, page, limit };
  }

  static async getEventById(eventId: string) {
    // WO-03: public event detail hides non-VISIBLE events (admins and the
    // owning coach load via their own endpoints, not this one).
    return prisma.event.findFirst({
      where: { id: eventId, visibility: 'VISIBLE' },
      include: {

        timeSlots: {
          where: {
            startTime: {
              gte: new Date(),
            },
          },
          take: 3,
          orderBy: {
            startTime: 'asc'
          }
        },
        coach: true,
      },
    });
  }

  static async getCoachEventById(eventId: string, coachId: string) {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        timeSlots: {
          orderBy: {
            startTime: 'asc'
          }
        },
        coach: true,
      },
    });

    if (!event) {
      throw new Error('Event not found');
    }

    if (event.coachId !== coachId) {
      throw new Error('Unauthorized: You can only view your own events');
    }

    return event;
  }

  static async searchEvents(params: EventSearchParams) {
    const { page = 1, limit = 10 } = params;
    const offset = (page - 1) * limit;

    // WO-03: DB-backed search fallback also filters to VISIBLE events.
    const where: any = { visibility: 'VISIBLE' };


    if (params.location) {
      // Add location search logic
    }

    if (params.date) {
      where.timeSlots = {
        some: {
          startTime: {
            gte: new Date(params.date),
            lt: new Date(new Date(params.date).getTime() + 24 * 60 * 60 * 1000),
          },
        },
      };
    }

    if (params.category) {
      where.eventTypes = {
        has: params.category,
      };
    }

    if (params.eventTypes && params.eventTypes.length > 0) {
      where.eventTypes = {
        hasSome: params.eventTypes
      };
    }

    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,
        include: {
          timeSlots: true,
          //  coach: true,
        },
        skip: offset,
        take: limit,
      }),
      prisma.event.count({ where }),
    ]);

    return { events, total, page, limit };
  }

  /**
   * Cancel a user's registration for an event's time slot (WO-02).
   *
   * Registrations are NEVER hard-deleted. Instead:
   *   - status         -> CANCELLED
   *   - cancelledAt    -> now()
   *   - availableSeats -> restored by `registrationCount`
   *
   * A registration that is already CANCELLED is treated as not-found so the
   * client cannot repeatedly restore seats by unregistering the same booking.
   */
  static async unregisterFromEvent(eventId: string, timeSlotId: string, userId: string) {
    return prisma.$transaction(async (tx) => {
      const registration = await tx.eventRegistration.findFirst({
        where: {
          userId,
          status: 'CONFIRMED',
          timeSlot: {
            eventId,
            id: timeSlotId,
          },
        },
      });

      if (!registration) {
        throw new Error('Registration not found');
      }

      await tx.eventRegistration.update({
        where: { id: registration.id },
        data: {
          status: 'CANCELLED',
          cancelledAt: new Date(),
        },
      });

      const timeSlot = await tx.timeSlot.findUnique({
        where: { id: timeSlotId },
      });

      if (timeSlot) {
        const restoredSeats = timeSlot.availableSeats + (registration.registrationCount || 1);
        await tx.timeSlot.update({
          where: { id: timeSlotId },
          data: {
            availableSeats: restoredSeats,
            isAvailable: true,
          },
        });
      }

      return true;
    });
  }

  /**
   * Mark a registration as ATTENDED or NO_SHOW (WO-02).
   *
   * Authorisation is enforced by the caller (Lambda handler) — this method
   * only performs the state transition. The caller MUST verify that
   * `actingUserId` is the coach that owns the event, or an admin.
   *
   * Idempotent: if the registration is already in the requested status the
   * existing row is returned unchanged (no duplicate attendance record and
   * `attendedAt` is not overwritten).
   */
  static async markAttendance(
    registrationId: string,
    status: 'ATTENDED' | 'NO_SHOW'
  ) {
    return prisma.$transaction(async (tx) => {
      const registration = await tx.eventRegistration.findUnique({
        where: { id: registrationId },
      });

      if (!registration) {
        throw new Error('Registration not found');
      }

      if (registration.status === status) {
        // Idempotent — do not overwrite attendedAt or emit a duplicate update.
        return registration;
      }

      if (registration.status === 'CANCELLED') {
        throw new Error('Cannot mark attendance on a cancelled registration');
      }

      return tx.eventRegistration.update({
        where: { id: registrationId },
        data: {
          status,
          attendedAt:
            status === 'ATTENDED' && !registration.attendedAt
              ? new Date()
              : registration.attendedAt,
        },
      });
    });
  }

  /**
   * Load a registration together with its owning event's coachId — used by
   * the attendance endpoint to authorise the caller (WO-02).
   */
  static async getRegistrationWithEventCoach(registrationId: string) {
    return prisma.eventRegistration.findUnique({
      where: { id: registrationId },
      include: {
        timeSlot: {
          include: {
            event: {
              select: { id: true, coachId: true },
            },
          },
        },
      },
    });
  }


  static async createEvent(data: {
    title: string;
    description: string;
    location: string;
    categories: string[];
    pricePerSeat: number;
    timeSlots: Array<{
      seats: number;
      startTime: string;
      endTime: string;
      date: string;
    }>;
    galleryImages: string[];
    coverImage: string;
    status: string;
    coachId: string;
  }) {
    // Validate price per seat is not negative
    if (data.pricePerSeat < 0) {
      throw new Error('Price per seat cannot be negative');
    }

    return prisma.$transaction(async (tx) => {
      // Get coach details + verify approval (WO-03).
      const coach = await tx.user.findUnique({
        where: { id: data.coachId },
        select: { name: true, isCoach: true, coachStatus: true }
      });

      if (!coach) {
        throw new Error('Coach not found');
      }
      if (!coach.isCoach || coach.coachStatus !== 'APPROVED') {
        throw new Error('Forbidden: only approved coaches can create events');
      }


      // WO-04: attempt EN→DE translation. TranslationService NEVER throws;
      // returns null when no provider is configured, keeping German fields
      // NULL without blocking event creation.
      const [titleDe, descriptionDe] = await Promise.all([
        TranslationService.translateToGerman(data.title),
        TranslationService.translateToGerman(data.description),
      ]);

      // Create the event
      const event = await tx.event.create({
        data: {
          title: data.title,
          titleDe,
          description: data.description,
          descriptionDe,
          eventTypes: data.categories as EventType[],
          pricePerSeat: data.pricePerSeat,
          status: data.status,
          coverImage: data.coverImage,
          galleryImages: data.galleryImages,
          location: data.location,
          coachId: data.coachId,
        },
        include: {
          timeSlots: true,
          coach: true
        }
      });

      // Create time slots
      const timeSlotPromises = data.timeSlots.map(slot => {
        // Now slot.startTime and slot.endTime are already UTC ISO strings
        return tx.timeSlot.create({
          data: {
            eventId: event.id,
            startTime: new Date(slot.startTime), // Convert ISO string to Date object
            endTime: new Date(slot.endTime),     // Convert ISO string to Date object
            totalSeats: slot.seats,
            availableSeats: slot.seats,
            isAvailable: true,
          },
        });
      });

      const timeSlots = await Promise.all(timeSlotPromises);

      // Index in Algolia only if event is published
      if (event.status === 'published') {
        await AlgoliaService.indexEvent({
          id: event.id,
          title: event.title,
          description: event.description,
          location: event.location,
          eventTypes: event.eventTypes,
          pricePerSeat: event.pricePerSeat,
          coverImage: event.coverImage || undefined,
          galleryImages: event.galleryImages,
          timeSlots,
          coachName: event.coach.name
        });
      }

      return {
        ...event,
        timeSlots,
      };
    });
  }

  static async deleteEvent(eventId: string) {
    await prisma.$transaction(async (tx) => {
      await tx.event.delete({
        where: { id: eventId }
      });
      
      // Remove from Algolia
      await AlgoliaService.deleteEvent(eventId);
    });
  }

  static async updateEvent(eventId: string, coachId: string, data: Partial<{
    title: string;
    description: string;
    location: string;
    categories: string[];
    pricePerSeat: number;
    status: string;
    coverImage: string;
    galleryImages: string[];
    timeSlots: Array<{
      id?: string;
      seats: number;
      startTime: string;
      endTime: string;
      date: string;
    }>;
  }>) {
    return prisma.$transaction(async (tx) => {
      // WO-03: verify the caller is still an APPROVED coach before mutating events.
      const coach = await tx.user.findUnique({
        where: { id: coachId },
        select: { isCoach: true, coachStatus: true },
      });
      if (!coach?.isCoach || coach.coachStatus !== 'APPROVED') {
        throw new Error('Forbidden: only approved coaches can update events');
      }

      // First get existing event with its time slots and registrations
      const existingEvent = await tx.event.findUnique({
        where: { id: eventId },
        include: {

          timeSlots: {
            include: {
              registrations: {
                select: {
                  id: true
                }
              }
            }
          },
          coach: true
        }
      });

      if (!existingEvent) {
        throw new Error('Event not found');
      }

      // Verify the coach owns this event
      if (existingEvent.coachId !== coachId) {
        throw new Error('Unauthorized: You can only update your own events');
      }

      // Handle time slots if they are being updated
      if (data.timeSlots) {
        // Create a map of existing time slots for easy lookup
        const existingSlots = new Map(existingEvent.timeSlots.map(slot => [slot.id, slot]));
        
        // Create a set of slot IDs that should remain
        const slotIdsToKeep = new Set(data.timeSlots.map(slot => slot.id).filter(Boolean));
        
        // Find slots that should be deleted
        const slotsToDelete = Array.from(existingSlots.keys())
          .filter(slotId => !slotIdsToKeep.has(slotId));
        
        // Check each slot to be deleted for registrations
        for (const slotId of slotsToDelete) {
          const slot = existingSlots.get(slotId);
          if (slot && slot.registrations.length > 0) {
            throw new Error(`Cannot delete time slot: There are ${slot.registrations.length} registration(s) for this time slot`);
          }
        }
        
        // Only delete slots that have no registrations
        if (slotsToDelete.length > 0) {
          await tx.timeSlot.deleteMany({
            where: {
              id: {
                in: slotsToDelete
              },
              registrations: {
                none: {}
              }
            }
          });
        }

        // Update or create time slots
        const timeSlotPromises = data.timeSlots.map(async slot => {
          const slotData = {
            startTime: new Date(slot.startTime),
            endTime: new Date(slot.endTime),
            totalSeats: slot.seats,
            eventId
          };

          if (slot.id) {
            // Update existing slot
            const existingSlot = existingSlots.get(slot.id);
            if (existingSlot) {
              // Calculate number of registered seats
              const registeredSeats = existingSlot.totalSeats - existingSlot.availableSeats;
              
              // Validate that new total seats is not less than registered seats
              if (slot.seats < registeredSeats) {
                throw new Error(`Cannot reduce total seats to ${slot.seats}: There are ${registeredSeats} registered seat(s) for this time slot`);
              }
              
              // Calculate new available seats: new total - registered seats
              const newAvailableSeats = slot.seats - registeredSeats;
              
              return tx.timeSlot.update({
                where: { id: slot.id },
                data: {
                  ...slotData,
                  availableSeats: newAvailableSeats,
                  isAvailable: newAvailableSeats > 0
                }
              });
            } else {
              // Slot ID provided but doesn't exist (shouldn't happen, but handle gracefully)
              throw new Error(`Time slot with ID ${slot.id} not found`);
            }
          } else {
            // Create new slot
            return tx.timeSlot.create({
              data: {
                ...slotData,
                availableSeats: slot.seats,
                isAvailable: true
              }
            });
          }
        });

        await Promise.all(timeSlotPromises);
      }

      // WO-04: re-translate any changed EN field. Null-safe; failures leave
      // the *De column untouched (undefined = "no change" in Prisma update).
      const titleDe = data.title
        ? await TranslationService.translateToGerman(data.title)
        : undefined;
      const descriptionDe = data.description
        ? await TranslationService.translateToGerman(data.description)
        : undefined;

      // Update the event
      const updatedEvent = await tx.event.update({
        where: { id: eventId },
        data: {
          ...(data.title && { title: data.title, titleDe }),
          ...(data.description && { description: data.description, descriptionDe }),
          ...(data.location && { location: data.location }),
          ...(data.categories && { eventTypes: data.categories as EventType[] }),
          ...(data.pricePerSeat && { pricePerSeat: data.pricePerSeat }),
          ...(data.status && { status: data.status }),
          ...(data.coverImage && { coverImage: data.coverImage }),
          ...(data.galleryImages && { galleryImages: data.galleryImages })
        },
        include: {
          timeSlots: true,
          coach: true
        }
      });

      // Update in Algolia only if event is published AND visible (WO-03:
      // never resurrect a HIDDEN/ARCHIVED event in search via a coach edit).
      if (updatedEvent.status === 'published' && updatedEvent.visibility === 'VISIBLE') {
        await AlgoliaService.indexEvent({
          id: updatedEvent.id,
          title: updatedEvent.title,
          description: updatedEvent.description,
          location: updatedEvent.location,
          eventTypes: updatedEvent.eventTypes,
          pricePerSeat: updatedEvent.pricePerSeat,
          coverImage: updatedEvent.coverImage || undefined,
          galleryImages: updatedEvent.galleryImages,
          timeSlots: updatedEvent.timeSlots,
          coachName: updatedEvent.coach.name
        });
      } else {
        // If event is not published OR not visible, ensure it's removed from Algolia
        await AlgoliaService.deleteEvent(updatedEvent.id);
      }

      return updatedEvent;
    });
  }

  static async getEventsByCoach(coachId: string, page = 1, limit = 10) {
    const offset = (page - 1) * limit;

    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where: {
          coachId: coachId,
        },
        include: {
          timeSlots: true,
          coach: {
            select: {
              id: true,
              name: true,
              email: true,
              profileImage: true
            }
          }
        },
        skip: offset,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.event.count({
        where: {
          coachId: coachId,
        }
      })
    ]);

    return { events, total, page, limit };
  }

  static async getConfirmationDetails(eventRegistrationId: string, userId: string): Promise<Confirmation> {
    const registration = await prisma.eventRegistration.findUnique({
      where: { id: eventRegistrationId },
      include: {
        timeSlot: {
          include: {
            event: {
              include: {
                coach: {
                  select: {
                    name: true,
                    firstName: true,
                    lastName: true,
                    profileImage: true,
                    coachProfile: {
                      select: {
                        description: true
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    if (!registration) {
      throw new Error('Registration not found');
    }

    // Check if the user owns this registration
    if (registration.userId !== userId) {
      throw new Error('Unauthorized to view this confirmation');
    }

    const event = registration.timeSlot.event;
    const coach = event.coach;

    return {
      id: registration.id,
      title: event.title,
      date: registration.timeSlot.startTime.toISOString(),
      startTime: registration.timeSlot.startTime.toISOString(),
      endTime: registration.timeSlot.endTime.toISOString(),
      location: event.location,
      description: event.description,
      price: event.pricePerSeat,
      registrationCount: registration.registrationCount,
      invitees: registration.inviteeEmails,
      coach: {
        name: coach.name,
        bio: coach.coachProfile?.description || '',
        image: coach.profileImage || ''
      }
    };
  }

  static async addInviteeEmail(registrationId: string, userId: string, email: string, sendCalendarInvite = true) {
    const registration = await prisma.eventRegistration.findUnique({
      where: { id: registrationId },
      select: {
        id: true,
        userId: true,
        inviteeEmails: true
      }
    });

    if (!registration) {
      throw new Error('Registration not found');
    }

    if (registration.userId !== userId) {
      throw new Error('Unauthorized to modify this registration');
    }

    // Check if email already exists
    if (registration.inviteeEmails.includes(email)) {
      throw new Error('Email already exists in invitees list');
    }

    const updatedRegistration = await prisma.eventRegistration.update({
      where: { id: registrationId },
      data: {
        inviteeEmails: [...registration.inviteeEmails, email]
      }
    });

    // Send calendar invite to the newly added email if requested
    if (sendCalendarInvite) {
      try {
        await this.sendCalendarInviteToNewInvitee(registrationId, email);
      } catch (error) {
        console.error('Error sending calendar invite to new invitee:', error);
        // Don't fail the operation if email sending fails
      }
    }

    return updatedRegistration;
  }

  static async removeInviteeEmail(registrationId: string, userId: string, email: string) {
    const registration = await prisma.eventRegistration.findUnique({
      where: { id: registrationId },
      select: {
        id: true,
        userId: true,
        inviteeEmails: true
      }
    });

    if (!registration) {
      throw new Error('Registration not found');
    }

    if (registration.userId !== userId) {
      throw new Error('Unauthorized to modify this registration');
    }

    const updatedEmails = registration.inviteeEmails.filter(e => e !== email);

    return prisma.eventRegistration.update({
      where: { id: registrationId },
      data: {
        inviteeEmails: updatedEmails
      }
    });
  }

  static async sendCalendarInviteToNewInvitee(registrationId: string, newEmail: string) {
    const registration = await prisma.eventRegistration.findUnique({
      where: { id: registrationId },
      include: {
        timeSlot: {
          include: {
            event: {
              include: {
                coach: {
                  select: {
                    name: true,
                    email: true
                  }
                }
              }
            }
          }
        },
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    if (!registration) {
      throw new Error('Registration not found');
    }

    const event = registration.timeSlot.event;
    const timeSlot = registration.timeSlot;

    const calendarEvent: CalendarEvent = {
      id: event.id,
      title: event.title,
      description: event.description,
      location: event.location,
      startTime: timeSlot.startTime,
      endTime: timeSlot.endTime,
      organizer: {
        name: event.coach.name,
        email: event.coach.email
      },
      attendees: [
        // Include the main registrant
        {
          email: registration.user.email,
          name: registration.user.name || undefined
        },
        // Include the new invitee
        { email: newEmail }
      ]
    };

    // Initialize email service
    const emailService = new EmailService(
      process.env.SES_REGION!,
      process.env.SES_FROM_EMAIL!
    );

    // Send calendar invite to the new invitee
    await emailService.sendCalendarInvite(calendarEvent, [newEmail]);

    return {
      message: 'Calendar invite sent successfully',
      recipient: newEmail
    };
  }

  static async sendCalendarInviteToInvitees(registrationId: string, userId: string, sesRegion: string, fromEmail: string) {
    const registration = await prisma.eventRegistration.findUnique({
      where: { id: registrationId },
      include: {
        timeSlot: {
          include: {
            event: {
              include: {
                coach: {
                  select: {
                    name: true,
                    email: true
                  }
                }
              }
            }
          }
        },
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    if (!registration) {
      throw new Error('Registration not found');
    }

    if (registration.userId !== userId) {
      throw new Error('Unauthorized to send invites for this registration');
    }

    if (registration.inviteeEmails.length === 0) {
      throw new Error('No invitees to send calendar invites to');
    }

    const event = registration.timeSlot.event;
    const timeSlot = registration.timeSlot;

    const calendarEvent: CalendarEvent = {
      id: event.id,
      title: event.title,
      description: event.description,
      location: event.location,
      startTime: timeSlot.startTime,
      endTime: timeSlot.endTime,
      organizer: {
        name: event.coach.name,
        email: event.coach.email
      },
      attendees: [
        // Include the main registrant
        {
          email: registration.user.email,
          name: registration.user.name || undefined
        },
        // Include all invitees
        ...registration.inviteeEmails.map(email => ({ email }))
      ]
    };

    // Initialize email service
    const emailService = new EmailService(sesRegion, fromEmail);

    // Send calendar invites to all recipients
    const allRecipients = [registration.user.email, ...registration.inviteeEmails];
    await emailService.sendCalendarInvite(calendarEvent, allRecipients);

    return {
      message: 'Calendar invites sent successfully',
      recipients: allRecipients.length,
      invitees: registration.inviteeEmails.length
    };
  }
} 