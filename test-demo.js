#!/usr/bin/env node

/**
 * Demo script to test the complete automation workflow
 * This script demonstrates how to run the automation against our test frontend
 */

const { spawn } = require('child_process');
const path = require('path');

console.log('BROWSER AUTOMATION DEMO');
console.log('==========================\n');

console.log('This demo will:');
console.log('1. Start the test frontend server');
console.log('2. Run the automation script');
console.log('3. Test login/logout with multiple credentials');
console.log('4. Generate detailed results\n');

// Function to run a command
function runCommand(command, args, description) {
  return new Promise((resolve, reject) => {
    console.log(`${description}...`);
    
    const child = spawn(command, args, {
      stdio: 'inherit',
      shell: true
    });

    child.on('close', (code) => {
      if (code === 0) {
        console.log(`${description} completed successfully`);
        resolve();
      } else {
        console.log(`${description} failed with code ${code}`);
        reject(new Error(`Command failed with code ${code}`));
      }
    });

    child.on('error', (error) => {
      console.log(`${description} failed: ${error.message}`);
      reject(error);
    });
  });
}

// Main demo function
async function runDemo() {
  try {
    // Step 1: Install dependencies if needed
    console.log('Checking dependencies...');
    await runCommand('npm', ['install'], 'Installing dependencies');

    // Step 2: Install browser binaries
    console.log('\n Installing browser binaries...');
    await runCommand('npm', ['run', 'install:browsers'], 'Installing Playwright browsers');

    // Step 3: Build TypeScript
    console.log('\n Building TypeScript...');
    await runCommand('npm', ['run', 'build'], 'Building TypeScript');

    // Step 4: Start frontend server
    console.log('\n Starting test frontend...');
    const serverProcess = spawn('npm', ['run', 'serve'], {
      stdio: 'pipe',
      shell: true
    });

    // Wait for server to start
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Step 5: Run automation
    console.log('\n Running automation tests...');
    await runCommand('npm', ['start'], 'Running automation tests');

    // Step 6: Cleanup
    console.log('\n Cleaning up...');
    serverProcess.kill();

    console.log('\n DEMO COMPLETED SUCCESSFULLY!');
    console.log('\n Generated files:');
    console.log('• results.json - Detailed test results');
    console.log('• screenshots/ - Failure screenshots (if any)');
    console.log('\n The automation successfully tested:');
    console.log('• Browser launch and navigation');
    console.log('• Login with multiple credentials');
    console.log('• Success validation');
    console.log('• Logout functionality');
    console.log('• Retry logic and error handling');

  } catch (error) {
    console.error('\n Demo failed:', error.message);
    process.exit(1);
  }
}

// Run the demo
if (require.main === module) {
  runDemo();
}

module.exports = { runDemo }; 