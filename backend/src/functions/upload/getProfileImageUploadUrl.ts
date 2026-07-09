import { APIGatewayProxyHandler } from 'aws-lambda';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { formatResponse, formatError } from '../../utils/api';
import { getCognitoUser } from '../../utils/auth';
import { randomUUID } from 'crypto';
import { prisma } from '../../services/prisma';

const ALLOWED_IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp'
];

const s3Client = new S3Client({ region: process.env.AWS_REGION });
const BUCKET_NAME = process.env.S3_BUCKET;
const CLOUDFRONT_DOMAIN = process.env.CLOUDFRONT_DOMAIN;

interface UploadRequest {
  fileName: string;
  contentType: string;
}

export const getUploadUrl: APIGatewayProxyHandler = async (event) => {
  try {
    console.log('getProfileImageUploadUrl', event);
    // Authenticate user
    const user = getCognitoUser(event);
    if (!user) {
      return {
        statusCode: 401,
        body: JSON.stringify({ message: 'Unauthorized' }),
      };
    }

    if (!event.body) {
      return formatError(new Error('Request body is required'));
    }

    const { fileName, contentType }: UploadRequest = JSON.parse(event.body);

    if (!fileName || !contentType) {
      return formatError(new Error('fileName and contentType are required'));
    }

    // Validate file extension
    const fileExtension = fileName.split('.').pop()?.toLowerCase();
    if (!fileExtension || !ALLOWED_IMAGE_EXTENSIONS.includes(fileExtension)) {
      return formatError(
        new Error(`Invalid file type. Allowed extensions: ${ALLOWED_IMAGE_EXTENSIONS.join(', ')}`)
      );
    }

    // Validate MIME type
    if (!ALLOWED_MIME_TYPES.includes(contentType)) {
      return formatError(
        new Error(`Invalid content type. Allowed types: ${ALLOWED_MIME_TYPES.join(', ')}`)
      );
    }

    // Generate a unique key for the profile image
    const key = `profile-images/${user.userId}/${randomUUID()}.${fileExtension}`;

    // Create the command to put the object
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      ContentType: contentType,
    });

    // Generate pre-signed URL (valid for 5 minutes)
    const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 300 });

    // Update the user's profile image URL in the database
    const cloudFrontUrl = `https://${CLOUDFRONT_DOMAIN}/${key}`;
    await prisma.user.update({
      where: { id: user.userId },
      data: { profileImage: cloudFrontUrl },
    });

    // Return the upload URL and CloudFront URL
    return formatResponse({
      success: true,
      data: {
        uploadUrl,
        key,
        url: cloudFrontUrl,
      },
    });
  } catch (error) {
    return formatError(error as Error);
  }
};

export const deleteProfileImage: APIGatewayProxyHandler = async (event) => {
  try {
    console.log('deleteProfileImage', event);
    // Authenticate user
    const user = getCognitoUser(event);
    if (!user) {
      return {
        statusCode: 401,
        body: JSON.stringify({ message: 'Unauthorized' }),
      };
    }

    // Get the user's current profile image
    const dbUser = await prisma.user.findUnique({
      where: { id: user.userId },
      select: { profileImage: true },
    });

    if (!dbUser?.profileImage) {
      return formatError(new Error('No profile image found'));
    }

    // Extract the key from the CloudFront URL
    const key = dbUser.profileImage.replace(`https://${CLOUDFRONT_DOMAIN}/`, '');

    // Verify that the image belongs to the user
    if (!key.startsWith(`profile-images/${user.userId}/`)) {
      return formatError(new Error('Unauthorized to delete this image'));
    }

    // Delete the object from S3
    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    await s3Client.send(command);

    // Update the user record to remove the profile image
    await prisma.user.update({
      where: { id: user.userId },
      data: { profileImage: null },
    });

    return formatResponse({
      success: true,
      message: 'Profile image deleted successfully',
    });
  } catch (error) {
    return formatError(error as Error);
  }
}; 