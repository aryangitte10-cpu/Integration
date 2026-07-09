import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function setupTunnel() {
  try {
    // Get the bastion IP from CloudFormation
    const { stdout: bastionIP } = await execAsync(
      'aws cloudformation describe-stacks --stack-name impactboard-serverless-v2-dev --query \'Stacks[0].Outputs[?OutputKey==`BastionPublicIP`].OutputValue\' --output text'
    );

    // Get the Aurora endpoint from CloudFormation
    const { stdout: auroraEndpoint } = await execAsync(
      'aws cloudformation describe-stacks --stack-name impactboard-serverless-v2-dev --query \'Stacks[0].Outputs[?OutputKey==`AuroraEndpoint`].OutputValue\' --output text'
    );

    console.log(`Setting up SSH tunnel...`);
    console.log(`Bastion IP: ${bastionIP}`);
    console.log(`Aurora Endpoint: ${auroraEndpoint}`);
    
    // Setup the SSH tunnel
    const sshCommand = `ssh -i ~/.ssh/bastion-key.pem -L 5432:${auroraEndpoint}:5432 ec2-user@${bastionIP}`;
    console.log(`Run this command to create the tunnel:`);
    console.log(sshCommand);
    
  } catch (error) {
    console.error('Error setting up tunnel:', error);
  }
}

setupTunnel(); 