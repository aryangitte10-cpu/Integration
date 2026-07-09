import { CloudFormationClient, DescribeStacksCommand } from '@aws-sdk/client-cloudformation';

async function getCloudFrontDomain() {
  const client = new CloudFormationClient({ region: process.env.AWS_REGION });
  const stage = process.env.STAGE || 'dev';
  
  try {
    const command = new DescribeStacksCommand({
      StackName: `impactboard-serverless-v2-${stage}`
    });
    
    const response = await client.send(command);
    const outputs = response.Stacks?.[0]?.Outputs;
    
    const cloudFrontDomain = outputs?.find(
      output => output.OutputKey === 'CloudFrontDomainName'
    )?.OutputValue;

    if (cloudFrontDomain) {
      console.log('CloudFront Domain:', cloudFrontDomain);
      console.log('\nAdd this to your .env file:');
      console.log(`CLOUDFRONT_DOMAIN=${cloudFrontDomain}`);
    } else {
      console.error('CloudFront domain not found in stack outputs');
    }
  } catch (error) {
    console.error('Error fetching CloudFront domain:', error);
  }
}

getCloudFrontDomain(); 