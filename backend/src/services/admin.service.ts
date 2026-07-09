import { prisma } from './prisma';
import { AlgoliaService } from './algolia.service';

/**
 * WO-03 admin service.
 *
 * Aggregation-only. No counters are stored on any table — every metric is
 * computed on read. Moderation and coach-approval mutations are also
 * concentrated here so admin handlers stay thin.
 */
export class AdminService {
  // ---------- Dashboard aggregates ----------

  static async getDashboard() {
    const [
      totalUsers,
      totalAdmins,
      coachCounts,
      eventCounts,
      registrationCounts,
      totalTimeSlots,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isAdmin: true } }),
      prisma.user.groupBy({ by: ['coachStatus'], _count: { _all: true } }),
      prisma.event.groupBy({ by: ['visibility'], _count: { _all: true } }),
      prisma.eventRegistration.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.timeSlot.count(),
    ]);

    const coachesByStatus = Object.fromEntries(
      coachCounts.map((r) => [r.coachStatus, r._count._all])
    );
    const eventsByVisibility = Object.fromEntries(
      eventCounts.map((r) => [r.visibility, r._count._all])
    );
    const registrationsByStatus = Object.fromEntries(
      registrationCounts.map((r) => [r.status, r._count._all])
    );

    return {
      users: {
        total: totalUsers,
        admins: totalAdmins,
      },
      coaches: {
        approved: coachesByStatus['APPROVED'] || 0,
        pending: coachesByStatus['PENDING'] || 0,
        rejected: coachesByStatus['REJECTED'] || 0,
        suspended: coachesByStatus['SUSPENDED'] || 0,
      },
      events: {
        visible: eventsByVisibility['VISIBLE'] || 0,
        hidden: eventsByVisibility['HIDDEN'] || 0,
        archived: eventsByVisibility['ARCHIVED'] || 0,
        total: Object.values(eventsByVisibility).reduce((s, n) => s + (n as number), 0),
        timeSlots: totalTimeSlots,
      },
      registrations: {
        confirmed: registrationsByStatus['CONFIRMED'] || 0,
        cancelled: registrationsByStatus['CANCELLED'] || 0,
        attended: registrationsByStatus['ATTENDED'] || 0,
        noShow: registrationsByStatus['NO_SHOW'] || 0,
        total: Object.values(registrationsByStatus).reduce(
          (s, n) => s + (n as number),
          0
        ),
      },
    };
  }

  // ---------- Users ----------

  static async listUsers(page = 1, limit = 25) {
    const offset = (page - 1) * limit;
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip: offset,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          name: true,
          firstName: true,
          lastName: true,
          phoneNumber: true,
          isCoach: true,
          isAdmin: true,
          coachStatus: true,
          lastActivityAt: true,
          createdAt: true,
        },
      }),
      prisma.user.count(),
    ]);
    return { users, total, page, limit };
  }

  static async getUserDetail(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        coachProfile: true,
      },
    });
    if (!user) return null;

    const grouped = await prisma.eventRegistration.groupBy({
      by: ['status'],
      where: { userId },
      _count: { _all: true },
    });
    const byStatus = grouped.reduce<Record<string, number>>((a, r) => {
      a[r.status] = r._count._all;
      return a;
    }, {});

    const coachedCount = user.isCoach
      ? await prisma.event.count({ where: { coachId: userId } })
      : 0;

    return {
      ...user,
      metrics: {
        total_bookings: Object.values(byStatus).reduce((s, n) => s + n, 0),
        total_confirmed: byStatus['CONFIRMED'] || 0,
        total_attended: byStatus['ATTENDED'] || 0,
        total_cancelled: byStatus['CANCELLED'] || 0,
        total_no_show: byStatus['NO_SHOW'] || 0,
        total_events_coached: coachedCount,
      },
    };
  }

  // ---------- Events ----------

  static async listEvents(filters: {
    page?: number;
    limit?: number;
    visibility?: 'VISIBLE' | 'HIDDEN' | 'ARCHIVED';
    status?: string;
  }) {
    const page = filters.page || 1;
    const limit = filters.limit || 25;
    const offset = (page - 1) * limit;
    const where: any = {};
    if (filters.visibility) where.visibility = filters.visibility;
    if (filters.status) where.status = filters.status;

    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,
        include: {
          coach: { select: { id: true, name: true, email: true } },
          timeSlots: { select: { id: true, startTime: true, endTime: true, totalSeats: true, availableSeats: true } },
        },
        skip: offset,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.event.count({ where }),
    ]);
    return { events, total, page, limit };
  }

  static async getEventDetail(eventId: string) {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        coach: { select: { id: true, name: true, email: true, coachStatus: true } },
        timeSlots: {
          include: {
            registrations: {
              select: {
                id: true,
                status: true,
                registrationCount: true,
                registeredAt: true,
                cancelledAt: true,
                attendedAt: true,
                user: { select: { id: true, email: true, name: true } },
              },
            },
          },
          orderBy: { startTime: 'asc' },
        },
      },
    });
    if (!event) return null;

    const allRegs = event.timeSlots.flatMap((s) => s.registrations);
    const metrics = {
      total_registrations: allRegs.length,
      confirmed: allRegs.filter((r) => r.status === 'CONFIRMED').length,
      cancelled: allRegs.filter((r) => r.status === 'CANCELLED').length,
      attended: allRegs.filter((r) => r.status === 'ATTENDED').length,
      noShow: allRegs.filter((r) => r.status === 'NO_SHOW').length,
      seats_sold: allRegs
        .filter((r) => r.status !== 'CANCELLED')
        .reduce((s, r) => s + (r.registrationCount || 1), 0),
    };
    return { ...event, metrics };
  }

  // ---------- Coaches ----------

  static async listCoaches(filters: {
    page?: number;
    limit?: number;
    status?: 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  }) {
    const page = filters.page || 1;
    const limit = filters.limit || 25;
    const offset = (page - 1) * limit;
    // A "coach" for admin purposes is anyone whose coachStatus != NONE, or who
    // already has a coach profile row. Filterable by status.
    const where: any = filters.status
      ? { coachStatus: filters.status }
      : { NOT: { coachStatus: 'NONE' } };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        include: {
          coachProfile: true,
          _count: { select: { coachedEvents: true } },
        },
        skip: offset,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);
    return { coaches: users, total, page, limit };
  }

  // ---------- Coach approval mutations ----------

  static async approveCoach(userId: string) {
    return prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        include: { coachProfile: true },
      });
      if (!user) throw new Error('User not found');
      if (user.coachStatus !== 'PENDING' && user.coachStatus !== 'SUSPENDED') {
        // Idempotent for APPROVED; explicit for NONE/REJECTED to force a request first.
        if (user.coachStatus === 'APPROVED') return user;
        throw new Error(
          `Cannot approve coach with status ${user.coachStatus}; a PENDING request is required`
        );
      }
      return tx.user.update({
        where: { id: userId },
        data: {
          coachStatus: 'APPROVED',
          isCoach: true,
          coachProfile: user.coachProfile
            ? undefined
            : {
                create: {
                  tagline: '',
                  areasOfExpertise: [],
                  certifications: [],
                  description: '',
                  profileCompletePercent: 10,
                },
              },
        },
        include: { coachProfile: true },
      });
    });
  }

  static async rejectCoach(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('User not found');
    return prisma.user.update({
      where: { id: userId },
      data: { coachStatus: 'REJECTED', isCoach: false },
    });
  }

  static async suspendCoach(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('User not found');
    // Revoke coach abilities but retain profile + history + coachedEvents.
    return prisma.user.update({
      where: { id: userId },
      data: { coachStatus: 'SUSPENDED', isCoach: false },
    });
  }

  static async unsuspendCoach(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('User not found');
    if (user.coachStatus !== 'SUSPENDED') {
      throw new Error('Only SUSPENDED coaches can be unsuspended');
    }
    return prisma.user.update({
      where: { id: userId },
      data: { coachStatus: 'APPROVED', isCoach: true },
    });
  }

  // ---------- Event moderation ----------

  static async setEventVisibility(
    eventId: string,
    visibility: 'VISIBLE' | 'HIDDEN' | 'ARCHIVED'
  ) {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: { coach: true, timeSlots: true },
    });
    if (!event) throw new Error('Event not found');

    const updated = await prisma.event.update({
      where: { id: eventId },
      data: { visibility },
      include: { coach: true, timeSlots: true },
    });

    // Keep Algolia in sync — remove from search index if not VISIBLE,
    // re-add when returning to VISIBLE (and only when status = published).
    try {
      if (visibility === 'VISIBLE' && updated.status === 'published') {
        await AlgoliaService.indexEvent({
          id: updated.id,
          title: updated.title,
          description: updated.description,
          location: updated.location,
          eventTypes: updated.eventTypes,
          pricePerSeat: updated.pricePerSeat,
          coverImage: updated.coverImage || undefined,
          galleryImages: updated.galleryImages,
          timeSlots: updated.timeSlots,
          coachName: updated.coach.name,
        });
      } else {
        await AlgoliaService.deleteEvent(updated.id);
      }
    } catch (err) {
      console.warn('Algolia sync failed in setEventVisibility:', (err as Error).message);
    }

    return updated;
  }
}
