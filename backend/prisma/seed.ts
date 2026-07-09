import { PrismaClient, EventType} from '.prisma/client';
import { addDays, addHours, setHours, startOfToday } from 'date-fns';

const prisma = new PrismaClient();

async function main() {
  // Clean existing data
  await prisma.$transaction([
    prisma.eventRegistration.deleteMany(),
    prisma.timeSlot.deleteMany(),
    prisma.eventPhoto.deleteMany(),
    prisma.eventInvitation.deleteMany(),
    prisma.recurrencePattern.deleteMany(),
    prisma.event.deleteMany(),
    prisma.coachAvailability.deleteMany(),
    prisma.coach.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  // Create Users
  const user1 = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'john@example.com',
      profileImage: 'https://randomuser.me/api/portraits/men/1.jpg',
    },
  });

  const user2 = await prisma.user.create({
    data: {
      name: 'Jane Smith',
      email: 'jane@example.com',
      profileImage: 'https://randomuser.me/api/portraits/women/1.jpg',
    },
  });

  // Create Coaches
  const coach1 = await prisma.coach.create({
    data: {
      name: 'Mike Johnson',
      email: 'mike@example.com',
      bio: 'Professional fitness trainer with 10 years of experience',
      profileImage: 'https://randomuser.me/api/portraits/men/2.jpg',
    },
  });

  const coach2 = await prisma.coach.create({
    data: {
      name: 'Sarah Wilson',
      email: 'sarah@example.com',
      bio: 'Yoga instructor and wellness coach',
      profileImage: 'https://randomuser.me/api/portraits/women/2.jpg',
    },
  });

  // Create Coach Availabilities
  const today = startOfToday();
  
  await prisma.coachAvailability.create({
    data: {
      coachId: coach1.id,
      daysOfWeek: [1, 3, 5], // Mon, Wed, Fri
      startTime: setHours(today, 9), // 9 AM
      endTime: setHours(today, 17), // 5 PM
      maxSlotsPerDay: 4,
      slotDuration: 60,
      startDate: today,
      endDate: addDays(today, 90),
      recurrenceType: 'WEEKLY',
    },
  });

  // Create Events with TimeSlots
  const event1 = await prisma.event.create({
    data: {
      title: 'Yoga Workshop',
      description: 'Beginner friendly yoga workshop',
      eventTypes: ['WORKSHOP', 'TRAINING'],
      organizerId: user1.id,
      coaches: {
        connect: [{ id: coach2.id }],
      },
      photos: {
        create: [
          {
            url: 'https://example.com/yoga1.jpg',
            caption: 'Yoga session',
          },
        ],
      },
      timeSlots: {
        create: [
          {
            startTime: addHours(today, 10),
            endTime: addHours(today, 11),
            totalSeats: 20,
            availableSeats: 18,
            isAvailable: true,
          },
          {
            startTime: addHours(addDays(today, 1), 10),
            endTime: addHours(addDays(today, 1), 11),
            totalSeats: 20,
            availableSeats: 20,
            isAvailable: true,
          },
        ],
      },
      recurrencePattern: {
        create: {
          frequency: 'WEEKLY',
          interval: 1,
          daysOfWeek: [2, 4], // Tue, Thu
          startDate: today,
          endDate: addDays(today, 90),
        },
      },
    },
  });

  // Create Event Registration
  await prisma.eventRegistration.create({
    data: {
      userId: user2.id,
      timeSlotId: (
        await prisma.timeSlot.findFirst({
          where: { eventId: event1.id },
        })
      )!.id,
    },
  });

  // Create Event Invitation
  await prisma.eventInvitation.create({
    data: {
      eventId: event1.id,
      senderId: user1.id,
      invitedEmail: 'invited@example.com',
      status: 'PENDING',
    },
  });

  console.log('Seed data created successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 