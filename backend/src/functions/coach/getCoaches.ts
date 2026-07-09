import { APIGatewayProxyHandler } from 'aws-lambda';
import { prisma } from '../../services/prisma';
import { formatResponse, formatError } from '../../utils/api';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const coaches = await prisma.user.findMany({
      where: {
        isCoach: true,
      },
      include: {
        coachProfile: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Remove sensitive information and format the response
    const formattedCoaches = coaches.map(coach => ({
      id: coach.id,
      name: coach.name,
      firstName: coach.firstName,
      lastName: coach.lastName,
      profileImage: coach.profileImage,
      profile: coach.coachProfile ? {
        tagline: coach.coachProfile.tagline,
        areasOfExpertise: coach.coachProfile.areasOfExpertise,
        certifications: coach.coachProfile.certifications,
        description: coach.coachProfile.description,
        profileCompletePercent: coach.coachProfile.profileCompletePercent,
      } : null,
    }));

    return formatResponse({
      success: true,
      data: formattedCoaches
    });
  } catch (error) {
    return formatError(error as Error);
  }
}; 