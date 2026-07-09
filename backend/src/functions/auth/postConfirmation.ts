import { PostConfirmationTriggerHandler } from 'aws-lambda';
import { prisma } from '../../services/prisma';

export const handler: PostConfirmationTriggerHandler = async (event) => {
  try {
    // Check if this is a new sign-up or just a password reset
    if (event.triggerSource !== 'PostConfirmation_ConfirmSignUp') {
      // If it's not a new sign-up (e.g., it's a password reset), just return the event
      return event;
    }

    // Extract user attributes from the Cognito event
    const {
      sub: userId,
      email,
      name,
      given_name: firstName,
      family_name: lastName,
      phone_number: phoneNumber,
      'custom:custom_role': isCoach
    } = event.request.userAttributes;

    console.log('event', JSON.stringify(event.request.userAttributes, null, 2));

    // WO-03: users cannot self-elevate to coach. If the signup form flagged
    // `custom:custom_role = 'coach'`, record a PENDING coach application so an
    // admin can review it; do NOT set `isCoach` and do NOT create the
    // CoachProfile automatically (the profile is created on approval).
    const wantsCoach = isCoach === 'coach';

    // Create user in our database
    const user = await prisma.user.create({
      data: {
        id: userId,
        email,
        name: name || email.split('@')[0], // Use email prefix as name if name is not provided
        firstName: firstName || '',
        lastName: lastName || '',
        // WO-02: phoneNumber is optional; only persist when Cognito provides it.
        ...(phoneNumber ? { phoneNumber } : {}),
        isCoach: false,
        coachStatus: wantsCoach ? 'PENDING' : 'NONE',
      },
    });


    // Return the event to Cognito
    return event;
  } catch (error) {
    console.error('Error in post confirmation handler:', error);
    throw error;
  }
}; 