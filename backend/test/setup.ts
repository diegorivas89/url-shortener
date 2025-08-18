// Global test setup
import { config } from 'dotenv';

// Load environment variables for testing
config({ path: '.env.test' });

// Increase timeout for database operations
jest.setTimeout(30000);

// Global test utilities
global.testUtils = {
  // Helper to create a valid URL for testing
  createValidUrl: (domain: string = 'example.com', path: string = '/test') => {
    return `https://${domain}${path}`;
  },

  // Helper to create an invalid URL for testing
  createInvalidUrl: (type: 'protocol' | 'format' | 'ip' | 'localhost' = 'format') => {
    switch (type) {
      case 'protocol':
        return 'javascript:alert("xss")';
      case 'format':
        return 'not-a-valid-url';
      case 'ip':
        return 'http://192.168.1.1/test';
      case 'localhost':
        return 'http://localhost:3000/test';
      default:
        return 'not-a-valid-url';
    }
  },

  // Helper to generate a random short code
  generateRandomShortCode: (length: number = 8) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  },

  // Helper to wait for async operations
  wait: (ms: number) => new Promise(resolve => setTimeout(resolve, ms)),

  // Helper to create test data
  createTestUrls: (count: number = 3) => {
    const urls = [];
    for (let i = 1; i <= count; i++) {
      urls.push(`https://example${i}.com/test${i}`);
    }
    return urls;
  }
};

// Mock console methods to reduce noise in tests
const originalConsoleLog = console.log;
const originalConsoleError = console.error;
const originalConsoleWarn = console.warn;

beforeAll(() => {
  // Suppress console output during tests unless there's an error
  console.log = jest.fn();
  console.warn = jest.fn();
  console.error = jest.fn();
});

afterAll(() => {
  // Restore console methods
  console.log = originalConsoleLog;
  console.error = originalConsoleError;
  console.warn = originalConsoleWarn;
});

// Global error handler for unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Global error handler for uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});
