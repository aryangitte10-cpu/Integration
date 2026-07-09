import { prisma } from './prisma';

export class UserService {
  /**
   * Return the user's profile augmented with dynamically-computed engagement
   * metrics (WO-02). No counters are stored on the User row; totals are
   * derived from EventRegistration.status on every read.
   */
  static async getUserProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        firstName: true,
        lastName: true,
        profileImage: true,
        phoneNumber: true,
        isCoach: true,
        lastActivityAt: true,
        createdAt: true,
      },
    });

    if (!user) return null;

    const grouped = await prisma.eventRegistration.groupBy({
      by: ['status'],
      where: { userId },
      _count: { _all: true },
    });

    const byStatus = grouped.reduce<Record<string, number>>((acc, row) => {
      acc[row.status] = row._count._all;
      return acc;
    }, {});

    const total_bookings = Object.values(byStatus).reduce((s, n) => s + n, 0);
    const total_attended = byStatus['ATTENDED'] || 0;
    const total_cancelled = byStatus['CANCELLED'] || 0;

    return {
      ...user,
      total_bookings,
      total_attended,
      total_cancelled,
    };
  }

  static async getUserEvents(userId: string, page = 1, limit = 10) {
    const offset = (page - 1) * limit;

    const [registrations, total] = await Promise.all([
      prisma.eventRegistration.findMany({
        where: { userId },
        include: {
          timeSlot: {
            include: {
              event: {
                include: {
                  coach: true,
                },
              },
            },
          },
        },
        skip: offset,
        take: limit,
        orderBy: { registeredAt: 'desc' },
      }),
      prisma.eventRegistration.count({
        where: { userId },
      }),
    ]);

    return { registrations, total, page, limit };
  }
}
