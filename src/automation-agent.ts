import { chromium, Browser, Page } from 'playwright';
import * as fs from 'fs';
import csv from 'csv-parser';
import * as dotenv from 'dotenv';
import {
  Credential,
  TestResult,
  ResultsData,
  AutomationConfig,
  Selectors,
  BrowserAutomationAgentInterface,
} from './types';

// Load environment variables
dotenv.config();

// Interface for CSV row data
interface CsvRow {
  username?: string;
  email?: string;
  user?: string;
  password?: string;
  pass?: string;
  description?: string;
  desc?: string;
}

/**
 * Loads default credentials from environment variables
 * @returns Credential[] - Array of credentials
 */
function loadDefaultCredentialsFromEnv(): Credential[] {
  const defaultCredentialsEnv = process.env['DEFAULT_CREDENTIALS'];
  
  if (!defaultCredentialsEnv) {
    // Fallback to hardcoded credentials if env var is not set
    return [
      {
        username: 'testuser1@example.com',
        password: 'password123',
        description: 'Test User 1',
      },
      {
        username: 'testuser2@example.com',
        password: 'password456',
        description: 'Test User 2',
      },
      {
        username: 'testuser3@example.com',
        password: 'password789',
        description: 'Test User 3',
      },
    ];
  }

  return defaultCredentialsEnv.split(',').map(cred => {
    const [username, password, description] = cred.split(':');
    return {
      username: username || '',
      password: password || '',
      description: description || username || '',
    };
  });
}

// Load default credentials from environment
const defaultCredentials: Credential[] = loadDefaultCredentialsFromEnv();

// Test configuration - Load from environment variables
const config: AutomationConfig = {
  testUrl: process.env['TEST_URL'] || 'http://localhost:3000',
  headless: process.env['HEADLESS'] === 'true',
  timeout: parseInt(process.env['TIMEOUT'] || '30000'),
  retryAttempts: parseInt(process.env['RETRY_ATTEMPTS'] || '2'),
  csvFilePath: process.env['CSV_FILE_PATH'] || 'credentials.csv',
  // Custom selectors for different frontends (optional)
  customSelectors: {
    // Uncomment and modify these for specific frontends:
    // usernameField: '#email, input[name="email"]',
    // passwordField: '#password, input[name="password"]',
    // submitButton: 'button[type="submit"], #login-btn',
    // logoutButton: 'a[href="/logout"], button:contains("Logout")',
    // successIndicator: '.dashboard, .welcome, #user-panel'
  },
  // Custom success indicators (optional)
  successTextIndicators: process.env['SUCCESS_INDICATORS']?.split(',') || [
    'Welcome to Dashboard',
    'Welcome',
    'Dashboard',
    'Profile',
    'Account',
    'User Dashboard',
    'Admin Panel',
    'Control Panel',
    'My Account',
    'User Profile',
    'Welcome back',
    'Hello',
    'Good morning',
    'Good afternoon',
    'Good evening',
  ],
  // Custom logout indicators (optional)
  logoutTextIndicators: process.env['LOGOUT_INDICATORS']?.split(',') || [
    'Login',
    'Sign In',
    'Welcome back',
    'Please log in',
    'Enter your credentials',
  ],
};

// Dynamic selectors that can be configured for different frontends
export const getSelectors = (): Selectors => {
  const defaultSelectors: Selectors = {
    // Common selectors that work with most login forms
    usernameField: 'input[type="text"], input[name="username"], input[name="email"], #username, #email, [data-testid="username"], [data-testid="email"]',
    passwordField: 'input[type="password"], input[name="password"], #password, [data-testid="password"]',
    submitButton: 'button[type="submit"], input[type="submit"], button:contains("Login"), button:contains("Sign In"), #login-button, [data-testid="login-button"]',
    logoutButton: 'button:contains("Logout"), button:contains("Sign Out"), a:contains("Logout"), #logout-button, [data-testid="logout-button"]',
    successIndicator: '.dashboard, .welcome, .user-info, .profile, #dashboard, [data-testid="dashboard"], [data-testid="welcome"]',
  };

  // Override with custom selectors if provided
  if (config.customSelectors) {
    return {
      ...defaultSelectors,
      ...config.customSelectors,
    };
  }

  return defaultSelectors;
};

// Get success indicators (custom or default)
export const getSuccessIndicators = (): string[] => {
  return config.successTextIndicators || [
    'Welcome to Dashboard',
    'Welcome',
    'Dashboard',
    'Profile',
    'Account',
    'User Dashboard',
    'Admin Panel',
    'Control Panel',
    'My Account',
    'User Profile',
    'Welcome back',
    'Hello',
    'Good morning',
    'Good afternoon',
    'Good evening',
  ];
};

/**
 * Loads credentials from a CSV file
 * @param csvFilePath - Path to the CSV file
 * @returns Promise<Credential[]> - Array of credentials
 */
async function loadCredentialsFromCSV(csvFilePath: string): Promise<Credential[]> {
  return new Promise((resolve) => {
    const credentials: Credential[] = [];

    if (!fs.existsSync(csvFilePath)) {
      console.log(`CSV file not found: ${csvFilePath}`);
      console.log('Using default credentials from script');
      resolve(defaultCredentials);
      return;
    }

    fs.createReadStream(csvFilePath)
      .pipe(csv())
      .on('data', (row: CsvRow) => {
        // Expect CSV columns: username,password,description
        credentials.push({
          username: row.username || row.email || row.user || '',
          password: row.password || row.pass || '',
          description: row.description || row.desc || row.username || row.email || row.user || '',
        });
      })
      .on('end', () => {
        if (credentials.length === 0) {
          console.log('No credentials found in CSV file');
          console.log('Using default credentials from script');
          resolve(defaultCredentials);
        } else {
          console.log(`Loaded ${credentials.length} credentials from CSV file`);
          resolve(credentials);
        }
      })
      .on('error', (error: Error) => {
        console.log(`Error reading CSV file: ${error.message}`);
        console.log('Using default credentials from script');
        resolve(defaultCredentials);
      });
  });
}

/**
 * Browser Automation Agent for login/logout testing
 */
export class BrowserAutomationAgent implements BrowserAutomationAgentInterface {
  public browser: Browser | null = null;
  public page: Page | null = null;
  public results: TestResult[] = [];
  public allAttempts: TestResult[] = []; // Track all attempts (successful and failed)
  public credentials: Credential[] = [];

  /**
   * Initializes the browser and loads credentials
   */
  public async initialize(): Promise<void> {
    console.log('Step 1: Loading credentials...');
    this.credentials = await loadCredentialsFromCSV(config.csvFilePath);

    console.log('Step 2: Launching browser...');
this.browser = await chromium.launch({
  headless: config.headless,
  args: config.headless
    ? ['--no-sandbox'] // No need to maximize in headless mode
    : ['--no-sandbox', '--start-maximized'], // Maximized only in headed mode
});

const context = await this.browser.newContext({
  viewport: config.headless ? { width: 1280, height: 720 } : null,
});


    this.page = await context.newPage();
    this.page.setDefaultTimeout(config.timeout);
    console.log('Browser launched successfully');
  }

  /**
   * Waits for a specified time with loading animation
   * @param ms - Milliseconds to wait
   * @param message - Loading message
   */
  private async waitWithLoader(ms: number, message: string): Promise<void> {
    const dots = ['.', '..', '...'];
    const startTime = Date.now();
    let dotIndex = 0;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      if (elapsed >= ms) {
        clearInterval(interval);
        return;
      }
      process.stdout.write(`\r   ${message}${dots[dotIndex]} (${Math.floor(elapsed / 1000)}s)`);
      dotIndex = (dotIndex + 1) % dots.length;
    }, 500);

    await new Promise(resolve => setTimeout(resolve, ms));
    clearInterval(interval);
    process.stdout.write(`\r${  ' '.repeat(50)  }\r`); // Clear the line
  }

  /**
   * Finds an element using multiple selectors (fallback approach)
   * @param selectors - Array of CSS selectors to try
   * @param timeout - Timeout in milliseconds
   * @returns Promise<ElementHandle | null> - Found element or null
   */
  private async findElement(selectors: string[], timeout: number = 5000): Promise<any> {
    if (!this.page) return null;

    for (const selector of selectors) {
      try {
        const element = await this.page.waitForSelector(selector, { timeout });
        if (element) {
          console.log(`Found element with selector: ${selector}`);
          return element;
        }
      } catch (error) {
        // Continue to next selector
        continue;
      }
    }

    console.log(`No element found with any selector: ${selectors.join(', ')}`);
    return null;
  }

  /**
   * Fills a form field with fallback selectors
   * @param fieldSelectors - Array of selectors for the field
   * @param value - Value to fill
   */
  private async fillField(fieldSelectors: string[], value: string): Promise<void> {
    const element = await this.findElement(fieldSelectors);
    if (element) {
      await element.fill(value);
    } else {
      throw new Error(`Could not find field with selectors: ${fieldSelectors.join(', ')}`);
    }
  }

  /**
   * Clicks an element with fallback selectors
   * @param buttonSelectors - Array of selectors for the button
   */
  private async clickButton(buttonSelectors: string[]): Promise<void> {
    const element = await this.findElement(buttonSelectors);
    if (element) {
      await element.click();
    } else {
      throw new Error(`Could not find button with selectors: ${buttonSelectors.join(', ')}`);
    }
  }

  /**
   * Runs a single test for a given credential
   * @param credential - The credential to test
   * @param attempt - The attempt number (for retry logic)
   * @returns Promise<TestResult> - The test result
   */
  public async runTest(credential: Credential, attempt: number = 1): Promise<TestResult> {
    const startTime = Date.now();
    const result: TestResult = {
      username: credential.username,
      description: credential.description,
      attempt,
      success: false,
      error: null,
      duration: 0,
      steps: [],
    };

    try {
      console.log(`\n Testing: ${credential.username} (Attempt ${attempt})`);

      if (!this.page) {
        throw new Error('Browser page not initialized');
      }

      // Step 1: Navigate to URL
      console.log('Navigating to login page...');
      await this.page.goto(config.testUrl, { waitUntil: 'networkidle' });
      await this.waitWithLoader(1000, 'Loading page');
      result.steps.push({ name: 'Navigate to URL', success: true });

      // Step 2: Clear any existing form data and enter credentials
      console.log('Entering credentials...');

      // Split selectors into arrays for fallback approach
      const usernameSelectors = getSelectors().usernameField.split(', ').map(s => s.trim());
      const passwordSelectors = getSelectors().passwordField.split(', ').map(s => s.trim());
      const submitSelectors = getSelectors().submitButton.split(', ').map(s => s.trim());
      const logoutSelectors = getSelectors().logoutButton.split(', ').map(s => s.trim());
      const successSelectors = getSelectors().successIndicator.split(', ').map(s => s.trim());

      // Fill username field
      await this.fillField(usernameSelectors, credential.username);

      // Fill password field
      await this.fillField(passwordSelectors, credential.password);

      await this.waitWithLoader(500, 'Filling form');
      result.steps.push({ name: 'Enter credentials', success: true });

      // Step 3: Submit login
      console.log('Submitting login...');
      await this.clickButton(submitSelectors);
      await this.waitWithLoader(2000, 'Processing login'); // Reduced from 3000 to 2000ms
      result.steps.push({ name: 'Submit login', success: true });

      // Quick check for immediate login failure
      console.log('Quick validation check...');
      const currentUrl = this.page!.url();
      if (currentUrl.includes('error') || currentUrl.includes('login')) {
        console.log('Still on login page, checking for errors...');
      }

      // Step 4: Validate successful login
      console.log('Validating login success...');

      // Quick check for login failure indicators first (faster failure detection)
      console.log('Checking for login failure indicators...');
      const errorSelectors = [
        '.error',
        '#errorMessage',
        '.alert-danger',
        '.error-message',
        '[data-testid="error"]'
      ];

      // Quick check for error messages (1 second - much faster)
      let loginFailed = false;
      let errorMessage = '';
      
      for (const errorSelector of errorSelectors) {
        try {
          const errorElement = await this.page!.waitForSelector(errorSelector, { timeout: 1000 });
          if (errorElement) {
            const errorText = await errorElement.textContent();
            errorMessage = errorText || 'Unknown error';
            console.log(`Login failed - Error detected: ${errorMessage}`);
            loginFailed = true;
            break; // Exit loop immediately when error is found
          }
        } catch (error) {
          // Continue checking other selectors
          continue;
        }
      }

      // If login failed, throw error immediately without checking success indicators
      if (loginFailed) {
        throw new Error(`Login failed - ${errorMessage}`);
      }

      // Only check for success indicators if no error was detected
      console.log('Checking for success indicators...');
      const successElement = await this.findElement(successSelectors, 2000);
      if (!successElement) {
        console.log('Login failed - No success indicator found, returning to login screen');
        throw new Error('Login failed - no success indicator found');
      }

      // Shorter wait for dashboard transition
      await this.waitWithLoader(500, 'Waiting for dashboard transition'); // Reduced from 1500 to 500ms

      // Quick success text validation (only if we found success element)
      let successText = '';
      const textSelectors = [
        '#dashboard h1',           // Dashboard heading
        '.dashboard h1',           // Dashboard heading (alternative)
        'h1',                     // Any h1 (fallback)
      ];

      console.log('Quick success text validation...');
      for (const textSelector of textSelectors) {
        try {
          const text = await this.page!.textContent(textSelector);
          if (text && text.trim()) {
            successText = text.trim();
            console.log(`Found success text: "${successText}"`);
            break;
          }
        } catch (error) {
          continue;
        }
      }

      // Quick validation of success text
      if (!successText || !getSuccessIndicators().some(indicator => successText.includes(indicator))) {
        throw new Error('Login failed - success text validation failed');
      }

      result.steps.push({ name: 'Validate login', success: true });

      // Step 5: Logout (only once if login was successful)
      console.log('Performing logout...');
      await this.clickButton(logoutSelectors);
      await this.waitWithLoader(100, 'Processing logout'); // Reduced from 200 to 100ms

      // Quick verification of logout (much faster check)
      try {
        await this.page!.waitForSelector('form', { timeout: 500 }); // Reduced from 1000 to 500ms
        console.log('Logout successful - login form visible');
      } catch (error) {
        console.log('Logout verification timeout, but continuing...');
      }
      result.steps.push({ name: 'Logout', success: true });

      result.success = true;
      result.duration = Date.now() - startTime;
      console.log(`Test completed successfully (${result.duration}ms)`);
    } catch (error) {
      result.success = false;
      result.error = error instanceof Error ? error.message : 'Unknown error';
      result.duration = Date.now() - startTime;
      console.log(`Test failed: ${result.error}`);

      // Take screenshot on failure
      if (this.page) {
        const screenshotPath = `screenshots/failure_${credential.username}_${Date.now()}.png`;
        await this.page.screenshot({ path: screenshotPath, fullPage: true });
        console.log(`Screenshot saved: ${screenshotPath}`);
      }

      // Immediately return to login screen for next user
      console.log('Returning to login screen for next user...');
    }

    return result;
  }

  /**
   * Runs all tests for all credentials
   */
  public async runAllTests(): Promise<void> {
    console.log('BROWSER AUTOMATION AGENT STARTING...\n');
    console.log(`Testing ${this.credentials.length} credentials`);
    console.log(`Target URL: ${config.testUrl}`);
    console.log(`Retry attempts: ${config.retryAttempts}\n`);

    const startTime = Date.now();

    try {
      await this.initialize();

      // Create screenshots directory
      if (!fs.existsSync('screenshots')) {
        fs.mkdirSync('screenshots');
      }

      // Test each credential
      for (let i = 0; i < this.credentials.length; i++) {
        const credential = this.credentials[i]!; // Use non-null assertion since we know the array has elements
        let testResult: TestResult | null = null;
        let attempts = 0;

        console.log(`\n Progress: ${i + 1}/${this.credentials.length}`);

        // Retry logic with immediate failure handling

        while (attempts < config.retryAttempts) {
          attempts++;
          testResult = await this.runTest(credential, attempts);

          if (testResult.success) {
            console.log(`Login successful on attempt ${attempts}`);
            break; // Success, no need to retry
          }

          if (attempts < config.retryAttempts) {
            console.log(`Login failed on attempt ${attempts}, retrying... (${attempts + 1}/${config.retryAttempts})`);
            await this.waitWithLoader(500, 'Quick retry delay');
          } else {
            console.log(`Login failed after ${attempts} attempts, moving to next user`);
          }
        }

                            if (testResult) {
                      // Add to all attempts (both successful and failed)
                      this.allAttempts.push(testResult);
                      
                      // Add the final result for this credential to final results
                      // (whether it succeeded or failed after all retries)
                      this.results.push(testResult);
                    }

        // Add delay between users (except for the last one)
        if (i < this.credentials.length - 1) {
          console.log('Moving to next user...');
          await this.waitWithLoader(500, 'Quick transition'); // Reduced from 1000 to 500ms
        }
      }

      // Generate final results
      const totalDuration = Date.now() - startTime;
      const passedTests = this.results.filter((r) => r.success).length;
      const failedTests = this.results.filter((r) => !r.success).length;
      const totalAttempts = this.allAttempts.length;
      const successfulAttempts = this.allAttempts.filter((r) => r.success).length;
      const failedAttempts = this.allAttempts.filter((r) => !r.success).length;

      // Save results to file
      const resultsData: ResultsData = {
        summary: {
          totalTests: this.credentials.length,
          passedTests,
          failedTests,
          totalAttempts,
          successfulAttempts,
          failedAttempts,
          totalDuration,
          timestamp: new Date().toISOString(),
        },
        results: this.results,
        allAttempts: this.allAttempts, // Include all attempts in results
      };

      fs.writeFileSync('results.json', JSON.stringify(resultsData, null, 2));

      // Print results
      console.log('\n FINAL RESULTS');
      console.log('================');
      console.log(`Total Tests: ${this.credentials.length}`);
      console.log(`Passed: ${passedTests}`);
      console.log(`Failed: ${failedTests}`);
      console.log(`Duration: ${totalDuration}ms`);
      console.log(`Success Rate: ${((passedTests / this.credentials.length) * 100).toFixed(1)}%`);
      
      // Print attempt statistics
      console.log('\n ATTEMPT STATISTICS');
      console.log('=====================');
      console.log(`Total Attempts: ${totalAttempts}`);
      console.log(`Successful Attempts: ${successfulAttempts}`);
      console.log(`Failed Attempts: ${failedAttempts}`);
      console.log(`Attempt Success Rate: ${((successfulAttempts / totalAttempts) * 100).toFixed(1)}%`);

      console.log('\n Detailed Results:');
      this.results.forEach((result, index) => {
        const status = result.success ? 'PASS' : 'FAIL';
        console.log(`${index + 1}. ${result.username} - ${status} (${result.duration}ms)`);
        if (!result.success && result.error) {
          console.log(`   Error: ${result.error}`);
        }
      });

      // Print detailed attempt report
      console.log('\n Detailed Attempt Report:');
      this.allAttempts.forEach((attempt, index) => {
        const status = attempt.success ? 'SUCCESS' : 'FAILED';
        const attemptText = attempt.attempt > 1 ? ` (Attempt ${attempt.attempt})` : '';
        console.log(`${index + 1}. ${attempt.username}${attemptText} - ${status} (${attempt.duration}ms)`);
        if (!attempt.success && attempt.error) {
          console.log(`Error: ${attempt.error}`);
        }
      });

      console.log('\n Files generated:');
      console.log('results.json - Detailed test results');
      console.log('screenshots/ - Failure screenshots (if any)');
    } catch (error) {
      console.error('Automation failed:', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      if (this.browser) {
        console.log('\n Cleaning up...');
        await this.browser.close();
        console.log('Browser closed');
      }
    }
  }
}

/**
 * Main function to run the automation
 */
async function main(): Promise<void> {
  const agent = new BrowserAutomationAgent();
  await agent.runAllTests();
}

// Handle command line execution
if (require.main === module) {
  main().catch((error) => {
    console.error('Unhandled error:', error instanceof Error ? error.message : 'Unknown error');
    process.exit(1);
  });
}
