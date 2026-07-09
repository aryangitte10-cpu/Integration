import { prisma } from './prisma';

export class CoachService {
  static async getCoachProfile(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        firstName: true,
        lastName: true,
        profileImage: true,
        isCoach: true,
        coachProfile: {
          select: {
            tagline: true,
            taglineDe: true,          // WO-04
            areasOfExpertise: true,
            certifications: true,
            description: true,
            descriptionDe: true,      // WO-04
            profileCompletePercent: true,
            createdAt: true,
            updatedAt: true
          }
        }
      }
    });
  }

  static async updateCoachProfile(userId: string, data: {
    tagline?: string;
    taglineDe?: string | null;           // WO-04: manual German edit; null clears.
    areasOfExpertise?: string[];
    certifications?: string[];
    description?: string;
    descriptionDe?: string | null;       // WO-04
  }) {
    // First check if the user is a coach
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { isCoach: true }
    });

    if (!user?.isCoach) {
      throw new Error('User is not a coach');
    }

    // Calculate profile completeness (based on EN fields only — DE is optional).
    const profileCompletePercent = this.calculateProfileCompleteness({
      tagline: data.tagline,
      areasOfExpertise: data.areasOfExpertise,
      certifications: data.certifications,
      description: data.description
    });

    // WO-04: normalise empty strings to null so cleared fields stay null.
    const normalizedTaglineDe =
      data.taglineDe === undefined
        ? undefined
        : (data.taglineDe && data.taglineDe.trim() ? data.taglineDe : null);
    const normalizedDescriptionDe =
      data.descriptionDe === undefined
        ? undefined
        : (data.descriptionDe && data.descriptionDe.trim() ? data.descriptionDe : null);

    // Update the coach profile
    return prisma.coachProfile.update({
      where: { userId },
      data: {
        ...(data.tagline !== undefined && { tagline: data.tagline }),
        ...(data.areasOfExpertise !== undefined && { areasOfExpertise: data.areasOfExpertise }),
        ...(data.certifications !== undefined && { certifications: data.certifications }),
        ...(data.description !== undefined && { description: data.description }),
        ...(normalizedTaglineDe !== undefined && { taglineDe: normalizedTaglineDe }),
        ...(normalizedDescriptionDe !== undefined && { descriptionDe: normalizedDescriptionDe }),
        profileCompletePercent
      }
    });
  }

  static calculateProfileCompleteness(profile: {
    tagline?: string;
    areasOfExpertise?: string[];
    certifications?: string[];
    description?: string;
  }): number {
    const fields = [
      { name: 'tagline', weight: 25, value: profile.tagline },
      { name: 'areasOfExpertise', weight: 25, value: profile.areasOfExpertise?.length },
      { name: 'certifications', weight: 25, value: profile.certifications?.length },
      { name: 'description', weight: 25, value: profile.description }
    ];

    let completeness = 0;
    fields.forEach(field => {
      if (field.value) {
        completeness += field.weight;
      }
    });

    return completeness;
  }
}
