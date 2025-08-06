import { Browser, Page } from 'playwright';

export interface Credential {
  username: string;
  password: string;
  description: string;
}

export interface TestStep {
  name: string;
  success: boolean;
}

export interface TestResult {
  username: string;
  description: string;
  attempt: number;
  success: boolean;
  error: string | null;
  duration: number;
  steps: TestStep[];
}

export interface TestSummary {
  totalTests: number;
  passedTests: number;
  failedTests: number;
  totalAttempts: number;
  successfulAttempts: number;
  failedAttempts: number;
  totalDuration: number;
  timestamp: string;
}

export interface ResultsData {
  summary: TestSummary;
  results: TestResult[];
  allAttempts: TestResult[]; // Include all attempts (successful and failed)
}

export interface AutomationConfig {
  testUrl: string;
  headless: boolean;
  timeout: number;
  retryAttempts: number;
  csvFilePath: string;
  // New dynamic configuration options
  customSelectors?: {
    usernameField?: string;
    passwordField?: string;
    submitButton?: string;
    logoutButton?: string;
    successIndicator?: string;
  };
  successTextIndicators?: string[];
  logoutTextIndicators?: string[];
}

export interface Selectors {
  usernameField: string;
  passwordField: string;
  submitButton: string;
  logoutButton: string;
  successIndicator: string;
}

export interface BrowserAutomationAgentInterface {
  browser: Browser | null;
  page: Page | null;
  results: TestResult[];
  credentials: Credential[];

  initialize(): Promise<void>;
  runTest(credential: Credential, attempt?: number): Promise<TestResult>;
  runAllTests(): Promise<void>;
}
