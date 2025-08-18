import { Urls } from '../src/storage/urls.schema';

// Test data generators
export const TestData = {
  // Valid URLs for testing
  validUrls: [
    'https://example.com/test1',
    'https://google.com/search?q=test',
    'https://github.com/user/repo',
    'https://stackoverflow.com/questions/12345',
    'https://medium.com/@user/article-title'
  ],

  // Invalid URLs for testing
  invalidUrls: [
    'not-a-url',
    'javascript:alert("xss")',
    'data:text/html,<script>alert("xss")</script>',
    'ftp://example.com/file',
    'mailto:user@example.com',
    'tel:+1234567890',
    'http://192.168.1.1/test',
    'http://localhost:3000/test',
    'http://127.0.0.1/test',
    'http://10.0.0.1/test',
    'http://172.16.0.1/test',
    'http://169.254.0.1/test'
  ],

  // Edge case URLs
  edgeCaseUrls: [
    '', // Empty string
    '   ', // Whitespace only
    'a'.repeat(3000), // Too long
    'https://', // Protocol only
    'https://.com', // No domain
    'https://example', // No TLD
    'https://example.', // Incomplete TLD
    'https://example..com', // Double dots
    'https://-example.com', // Leading hyphen
    'https://example-.com', // Trailing hyphen
    'https://example--.com', // Double hyphens
    'https://example.com/', // Just slash
    'https://example.com//', // Double slash
    'https://example.com///', // Triple slash
  ],

  // Short codes for testing
  shortCodes: [
    'abc12345',
    'xyz98765',
    'test1234',
    'demo5678',
    'sample9'
  ],

  // Generate random test data
  generateRandomUrl: (domain: string = 'example.com', path: string = '/test') => {
    const randomId = Math.random().toString(36).substring(7);
    return `https://${domain}${path}?id=${randomId}`;
  },

  generateRandomShortCode: (length: number = 8) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  },

  // Create mock URL objects
  createMockUrl: (overrides: Partial<Urls> = {}): Urls => {
    const defaultUrl: Urls = {
      originalUrl: 'https://example.com/test',
      shortCode: 'test1234',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    return { ...defaultUrl, ...overrides };
  },

  // Create multiple mock URLs
  createMockUrls: (count: number = 3): Urls[] => {
    const urls: Urls[] = [];
    for (let i = 1; i <= count; i++) {
      urls.push(TestData.createMockUrl({
        originalUrl: `https://example${i}.com/test${i}`,
        shortCode: `test${i}234`,
      }));
    }
    return urls;
  }
};

// Test helpers
export const TestHelpers = {
  // Wait for a specified time
  wait: (ms: number) => new Promise(resolve => setTimeout(resolve, ms)),

  // Wait for database operations to complete
  waitForDb: async (ms: number = 100) => {
    await TestHelpers.wait(ms);
  },

  // Generate test request headers
  getTestHeaders: (overrides: Record<string, string> = {}) => {
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'User-Agent': 'Jest-Test-Suite',
      ...overrides
    };
  },

  // Validate URL response structure
  validateUrlResponse: (response: any) => {
    expect(response).toHaveProperty('originalUrl');
    expect(response).toHaveProperty('shortCode');
    expect(response).toHaveProperty('clicks');
    expect(response).toHaveProperty('createdAt');
    expect(response).toHaveProperty('updatedAt');
    
    expect(typeof response.originalUrl).toBe('string');
    expect(typeof response.shortCode).toBe('string');
    expect(typeof response.clicks).toBe('number');
    expect(response.createdAt).toBeInstanceOf(Date);
    expect(response.updatedAt).toBeInstanceOf(Date);
    
    expect(response.shortCode).toHaveLength(8);
    expect(response.clicks).toBeGreaterThanOrEqual(0);
  },

  // Validate error response structure
  validateErrorResponse: (response: any, expectedStatus: number = 400) => {
    expect(response.status).toBe(expectedStatus);
    expect(response.body).toHaveProperty('message');
    expect(typeof response.body.message).toBe('string');
    expect(response.body.message.length).toBeGreaterThan(0);
  },

  // Validate 404 error response structure
  validate404Response: (response: any, shortCode?: string) => {
    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('message', 'URL not found');
    expect(response.body).toHaveProperty('error', 'URL not found');
    expect(response.body).toHaveProperty('statusCode', 404);
    if (shortCode) {
      expect(response.body).toHaveProperty('shortCode', shortCode);
    }
    expect(response.body).toHaveProperty('timestamp');
    expect(new Date(response.body.timestamp)).toBeInstanceOf(Date);
  },

  // Clean up test data
  cleanupTestData: async (collections: any[]) => {
    for (const collection of collections) {
      try {
        await collection.deleteMany({});
      } catch (error) {
        console.warn('Failed to cleanup collection:', error);
      }
    }
  }
};

// Test constants
export const TestConstants = {
  TIMEOUTS: {
    SHORT: 1000,
    MEDIUM: 5000,
    LONG: 10000,
    VERY_LONG: 30000
  },
  
  LIMITS: {
    MAX_URL_LENGTH: 2048,
    MIN_URL_LENGTH: 10,
    SHORT_CODE_LENGTH: 8,
    MAX_SHORT_CODE_ATTEMPTS: 10
  },
  
  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    NOT_FOUND: 404,
    METHOD_NOT_ALLOWED: 405,
    INTERNAL_SERVER_ERROR: 500
  }
};
