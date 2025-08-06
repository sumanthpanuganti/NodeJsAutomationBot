# Browser Automation Agent

A **dynamic TypeScript-based browser automation agent** for login/logout testing using Playwright. This project provides automated browser testing with multiple credentials, comprehensive reporting, and flexible configuration for any frontend.

## Features

- **Dynamic Frontend Support**: Works with any frontend URL by configuring selectors
- **TypeScript Implementation**: Full type safety and modern ES2020 features
- **Automated Browser Launch**: Uses Playwright for reliable browser automation
- **Multi-Credential Testing**: Tests login/logout with multiple user credentials
- **CSV Support**: Read credentials from CSV file or use hardcoded credentials
- **Retry Logic**: Automatic retry on failed login attempts (configurable)
- **Screenshot Capture**: Takes screenshots on test failures for debugging
- **Structured Reporting**: Generates detailed JSON results and console output
- **Error Handling**: Comprehensive error handling and logging
- **Code Quality**: ESLint and Prettier for consistent code style
- **Simple Frontend**: Built-in test page for automation testing
- **Flexible Configuration**: Custom selectors and indicators for different frontends

## Prerequisites

### System Requirements
- **Node.js**: Version 18.0.0 or higher
- **npm**: Version 8.0.0 or higher
- **Operating System**: Windows, macOS, or Linux
- **Memory**: Minimum 2GB RAM (4GB recommended)
- **Disk Space**: At least 500MB free space

### Dependencies

#### Core Dependencies
- **playwright**: ^1.40.0 - Browser automation framework
- **csv-parser**: ^3.0.0 - CSV file parsing
- **dotenv**: ^17.2.1 - Environment variable management

#### Development Dependencies
- **typescript**: ^5.3.3 - TypeScript compiler
- **ts-node**: ^10.9.2 - TypeScript execution
- **@types/node**: ^20.10.5 - Node.js type definitions
- **eslint**: ^8.56.0 - Code linting
- **prettier**: ^3.1.1 - Code formatting
- **http-server**: ^14.1.1 - Local development server

## Setup Instructions

### Step 1: Clone and Navigate

# Navigate to your project directory
cd AutomationBot

### Step 2: Install Dependencies
# Install all dependencies
npm install

### Step 3: Install Browser Binaries
# Install Playwright browser binaries (Chrome, Firefox, Safari)
npm run install:browsers

### Step 4: Build the Project
# Compile TypeScript to JavaScript
npm run build

### Step 5: Verify Installation
# Check if everything is working
npm run type-check

## How to Run the Test Bot

### Method 1: Quick Demo (Recommended for First Time)
# Run complete demo with test frontend
npm run demo

This will:
- Install dependencies if needed
- Install browser binaries
- Build TypeScript
- Start test frontend server
- Run automation tests
- Generate results and screenshots

### Method 2: Standard Execution
# Start test frontend (in one terminal)
npm run serve

# Run automation (in another terminal)
npm start

### Method 3: Development Mode
# Run directly with ts-node (no build required)
npm run dev

### Method 4: Custom Configuration
# Set custom environment variables
TEST_URL=https://your-website.com/login npm start


## Project Structure

AutomationBot/
├── src/
│   ├── automation-agent.ts    # Main automation script
│   └── types.ts              # TypeScript interfaces
├── public/
│   └── index.html            # Test login page
├── dist/                     # Compiled JavaScript
├── screenshots/              # Failure screenshots
├── credentials.csv           # Main credentials file
├── test-credentials.csv      # Test credentials file
├── test-demo.js             # Demo script
├── results.json             # Generated test results
├── package.json             # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
├── .eslintrc.js           # ESLint configuration
├── .prettierrc            # Prettier configuration
└── README.md              # This file

## Configuration

### Environment Variables
Create a `.env` file in the root directory:

# Target URL for testing
TEST_URL=http://localhost:3000

# Browser settings
HEADLESS=false
TIMEOUT=30000

# Retry settings
RETRY_ATTEMPTS=2

# CSV file path
CSV_FILE_PATH=credentials.csv

# Success indicators (comma-separated)
SUCCESS_INDICATORS=Welcome to Dashboard,Welcome,Dashboard,Profile

### CSV Credentials Format
Create a `credentials.csv` file:

username,password,description
user1@example.com,password123,Test User 1
user2@example.com,password456,Test User 2
admin@example.com,admin123,Admin User

### Custom Selectors
For custom frontends, modify the selectors in `src/automation-agent.ts`:

const selectors = {
  usernameField: 'input[type="text"], input[name="username"], #email',
  passwordField: 'input[type="password"], input[name="password"], #password',
  submitButton: 'button[type="submit"], #login-button',
  logoutButton: 'button:contains("Logout"), #logout-button',
  successIndicator: '.dashboard, .welcome, #user-panel'
};

## Test Credentials

The built-in test frontend accepts these credentials:

| Username | Password | Description |
|----------|----------|-------------|
| `testuser1@example.com` | `password123` | Valid User 1 |
| `testuser2@example.com` | `password456` | Valid User 2 |
| `testuser3@example.com` | `password789` | Valid User 3 |
| `demo@test.com` | `demo123` | Demo User |
| `admin@example.com` | `admin456` | Admin User |

## Expected Output

### Console Output
BROWSER AUTOMATION DEMO
==========================

This demo will:
1. Start the test frontend server
2. Run the automation script
3. Test login/logout with multiple credentials
4. Generate detailed results

BROWSER AUTOMATION AGENT STARTING...

Testing 5 credentials
Target URL: http://localhost:3000
Retry attempts: 2

Progress: 1/5
Testing: testuser1@example.com (Attempt 1)
Navigating to login page...
Entering credentials...
Submitting login...
Validating login success...
Performing logout...
Test completed successfully (11337ms)

FINAL RESULTS
================
Total Tests: 5
Passed: 3
Failed: 2
Duration: 57927ms
Success Rate: 60.0%

### Generated Files
- `results.json` - Detailed test results with statistics
- `screenshots/` - Failure screenshots for debugging

## Development Commands

# Type checking
npm run type-check

# Linting
npm run lint
npm run lint:fix

# Code formatting
npm run format

# Build TypeScript
npm run build

# Serve frontend (for testing)
npm run serve

# Run automation
npm start

# Run complete demo
npm run demo

## Troubleshooting

### Common Issues

#### 1. Browser Launch Failed
# Reinstall browser binaries
npm run install:browsers

#### 2. TypeScript Compilation Errors
# Check TypeScript configuration
npm run type-check

#### 3. Element Not Found
- Verify selectors in browser developer tools
- Check if the target website has changed
- Update selectors in configuration

#### 4. Network Timeout
- Increase timeout in configuration
- Check internet connection
- Verify target URL is accessible

### Debug Mode
# Run with verbose logging
DEBUG=* npm start

## Assumptions Made

### Technical Assumptions
1. **Browser Compatibility**: Assumes modern browsers (Chrome, Firefox, Safari)
2. **JavaScript Enabled**: Target websites must have JavaScript enabled
3. **Standard HTML Forms**: Assumes standard HTML form elements
4. **Network Connectivity**: Requires stable internet connection
5. **CSV Format**: Assumes comma-separated values format for credentials

### Functional Assumptions
1. **Login Flow**: Assumes standard username/password login process
2. **Success Indicators**: Assumes presence of success indicators after login
3. **Logout Functionality**: Assumes logout button/link is available
4. **Error Handling**: Assumes error messages are displayed on failed login
5. **Retry Logic**: Assumes retrying failed attempts is acceptable

### Security Assumptions
1. **Test Environment**: Designed for testing environments, not production
2. **Credential Storage**: Assumes secure handling of test credentials
3. **Screenshot Privacy**: Screenshots may contain sensitive information
4. **Rate Limiting**: Assumes target websites allow automated testing

## Security Considerations

### Best Practices
1. **Use Test Credentials**: Never use real production credentials
2. **Secure Storage**: Store credentials securely, not in version control
3. **Environment Variables**: Use `.env` files for sensitive configuration
4. **Screenshot Cleanup**: Regularly clean up failure screenshots
5. **Rate Limiting**: Respect target website's rate limiting policies

### Privacy
- Screenshots may contain sensitive information
- Logs may contain usernames and URLs
- Results files contain test data
- Clean up generated files regularly

## Performance Considerations

### Optimization Tips
1. **Headless Mode**: Use `HEADLESS=true` for faster execution
2. **Timeout Settings**: Adjust timeouts based on target website speed
3. **Retry Logic**: Limit retry attempts to avoid excessive load
4. **Batch Processing**: Test multiple credentials efficiently
5. **Resource Cleanup**: Ensure browser instances are properly closed

## Contributing

### Development Setup
# Install development dependencies
npm install

# Set up pre-commit hooks
npm run lint:fix
npm run format

### Code Standards
- Follow TypeScript best practices
- Use ESLint for code quality
- Format code with Prettier
- Write meaningful commit messages

## License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**Ready for any frontend!** This automation works with any website by configuring the selectors and indicators. See `config-examples.md` for detailed examples for different types of applications. 