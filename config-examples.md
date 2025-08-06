# Dynamic Automation Configuration Examples

This automation can now work with **any frontend URL** by configuring the selectors and indicators. Here are examples for different types of applications:

## **Example 1: Standard Login Form**

```typescript
const config: AutomationConfig = {
  testUrl: 'https://example.com/login',
  headless: false,
  timeout: 30000,
  retryAttempts: 2,
  csvFilePath: 'credentials.csv',
  // Uses default selectors - works with most standard forms
};
```

## **Example 2: React/Modern App**

```typescript
const config: AutomationConfig = {
  testUrl: 'https://myapp.com/auth',
  headless: false,
  timeout: 30000,
  retryAttempts: 2,
  csvFilePath: 'credentials.csv',
  customSelectors: {
    usernameField: 'input[data-testid="email"], #email, input[name="email"]',
    passwordField: 'input[data-testid="password"], #password, input[name="password"]',
    submitButton: 'button[data-testid="login-button"], button:contains("Sign In")',
    logoutButton: 'button[data-testid="logout"], a[href="/logout"]',
    successIndicator: '[data-testid="dashboard"], .dashboard, .welcome'
  },
  successTextIndicators: [
    'Welcome back',
    'Dashboard',
    'My Account',
    'Profile'
  ]
};
```

## **Example 3: WordPress Admin**

```typescript
const config: AutomationConfig = {
  testUrl: 'https://mysite.com/wp-admin',
  headless: false,
  timeout: 30000,
  retryAttempts: 2,
  csvFilePath: 'credentials.csv',
  customSelectors: {
    usernameField: '#user_login, input[name="log"]',
    passwordField: '#user_pass, input[name="pwd"]',
    submitButton: '#wp-submit, input[type="submit"]',
    logoutButton: 'a[href*="logout"], .logout a',
    successIndicator: '#wpadminbar, .welcome-panel'
  },
  successTextIndicators: [
    'Dashboard',
    'Welcome to WordPress',
    'Howdy'
  ]
};
```

## **Example 4: E-commerce Platform**

```typescript
const config: AutomationConfig = {
  testUrl: 'https://shop.com/account/login',
  headless: false,
  timeout: 30000,
  retryAttempts: 2,
  csvFilePath: 'credentials.csv',
  customSelectors: {
    usernameField: '#customer_email, input[name="customer[email]"]',
    passwordField: '#customer_password, input[name="customer[password]"]',
    submitButton: 'button[type="submit"], input[value="Sign In"]',
    logoutButton: 'a[href="/account/logout"], button:contains("Logout")',
    successIndicator: '.account-page, .customer-info'
  },
  successTextIndicators: [
    'My Account',
    'Order History',
    'Account Details'
  ]
};
```

## **Example 5: Custom Application**

```typescript
const config: AutomationConfig = {
  testUrl: 'https://mycustomapp.com/login',
  headless: false,
  timeout: 30000,
  retryAttempts: 2,
  csvFilePath: 'credentials.csv',
  customSelectors: {
    usernameField: '.login-form input[type="text"], #username',
    passwordField: '.login-form input[type="password"], #password',
    submitButton: '.login-form button, #login-btn',
    logoutButton: '.user-menu .logout, #logout-btn',
    successIndicator: '.main-content, .user-dashboard'
  },
  successTextIndicators: [
    'Welcome to MyApp',
    'Dashboard',
    'User Panel'
  ],
  logoutTextIndicators: [
    'Login to MyApp',
    'Please sign in'
  ]
};
```

## **How to Use**

1. **Copy the example** that matches your frontend type
2. **Update the `testUrl`** to your actual frontend URL
3. **Modify the selectors** if needed (use browser dev tools to find elements)
4. **Update success/logout indicators** to match your app's text
5. **Test with a single credential first**

## **Finding Selectors**

Use browser dev tools to find the right selectors:

1. **Right-click** on the username field → **Inspect**
2. **Copy the selector** (ID, class, or attribute)
3. **Test the selector** in browser console: `document.querySelector('your-selector')`

## **Testing Your Configuration**

```bash
# Test with a single credential first
npm run build
npm start
```

The automation will show which selectors it finds and uses, making it easy to debug and adjust. 