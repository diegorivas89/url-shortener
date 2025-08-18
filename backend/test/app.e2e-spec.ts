import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection, createConnection } from 'mongoose';

describe('Url Shortener', () => {
  let app: INestApplication;
  let mongoMemoryServer: MongoMemoryServer;
  let mongoConnection: Connection;

  beforeAll(async () => {
    // Start in-memory MongoDB
    mongoMemoryServer = await MongoMemoryServer.create();
    const mongoUri = mongoMemoryServer.getUri();

    // Connect to in-memory MongoDB
    mongoConnection = createConnection(mongoUri);

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
        }),
        MongooseModule.forRoot(mongoUri),
        AppModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }));
    app.enableCors({
      origin: 'http://localhost:3000',
      credentials: true,
    });

    await app.init();
  });

  afterAll(async () => {
    // Clean up
    if (mongoConnection) {
      await mongoConnection.close();
    }
    if (mongoMemoryServer) {
      await mongoMemoryServer.stop();
    }
    if (app) {
      await app.close();
    }
  });

  beforeEach(async () => {
    // Clear all collections before each test
    const collections = mongoConnection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  });

  describe('URL Shortening', () => {
    describe('POST /urls', () => {
      it('should create a shortened URL with valid URL', async () => {
        const validUrl = 'https://example.com/very-long-url-that-needs-shortening';

        const response = await request(app.getHttpServer())
          .post('/urls')
          .send({ originalUrl: validUrl })
          .expect(201);

        expect(response.body).toHaveProperty('originalUrl', validUrl);
        expect(response.body).toHaveProperty('shortCode');
        expect(response.body.shortCode).toHaveLength(8);
        expect(response.body).toHaveProperty('createdAt');
        expect(response.body).toHaveProperty('updatedAt');
      });

      it('should add https:// protocol if not provided', async () => {
        const urlWithoutProtocol = 'example.com/test-url';

        const response = await request(app.getHttpServer())
          .post('/urls')
          .send({ originalUrl: urlWithoutProtocol })
          .expect(201);

        expect(response.body.originalUrl).toBe(`https://${urlWithoutProtocol}`);
      });

      it('should reject invalid URL format', async () => {
        const invalidUrl = 'not-a-valid-url';

        const response = await request(app.getHttpServer())
          .post('/urls')
          .send({ originalUrl: invalidUrl })
          .expect(400);

        expect(response.body.message).toBeDefined();
        expect(response.body.error).toBeDefined();
      });

      it('should reject URLs with invalid protocols', async () => {
        const invalidProtocolUrl = 'javascript:alert("xss")';

        const response = await request(app.getHttpServer())
          .post('/urls')
          .send({ originalUrl: invalidProtocolUrl })
          .expect(400);

          expect(response.body.message).toBeDefined();
          expect(response.body.error).toBeDefined();
      });

      it('should reject IP addresses', async () => {
        const ipUrl = 'http://192.168.1.1/test';

        const response = await request(app.getHttpServer())
          .post('/urls')
          .send({ originalUrl: ipUrl })
          .expect(400);

          expect(response.body.message).toBeDefined();
          expect(response.body.errors).toBeDefined();
      });

      it('should reject localhost URLs', async () => {
        const localhostUrl = 'http://localhost:3000/test';

        const response = await request(app.getHttpServer())
          .post('/urls')
          .send({ originalUrl: localhostUrl })
          .expect(400);

          expect(response.body.message).toBeDefined();
          expect(response.body.error).toBeDefined();
      });

      it('should reject empty URL', async () => {
        const response = await request(app.getHttpServer())
          .post('/urls')
          .send({ originalUrl: '' })
          .expect(400);

        expect(response.body.message).toBeDefined();
        expect(response.body.error).toBeDefined();
      });

      it('should reject missing originalUrl field', async () => {
        const response = await request(app.getHttpServer())
          .post('/urls')
          .send({})
          .expect(400);

          expect(response.body.message).toBeDefined();
          expect(response.body.error).toBeDefined();
      });

      it('should generate unique short codes for different URLs', async () => {
        const url1 = 'https://example1.com/test1';
        const url2 = 'https://example2.com/test2';

        const response1 = await request(app.getHttpServer())
          .post('/urls')
          .send({ originalUrl: url1 })
          .expect(201);

        const response2 = await request(app.getHttpServer())
          .post('/urls')
          .send({ originalUrl: url2 })
          .expect(201);

        expect(response1.body.shortCode).not.toBe(response2.body.shortCode);
      });

      it('should handle very long URLs', async () => {
        const longUrl = 'https://example.com/' + 'a'.repeat(2000);

        const response = await request(app.getHttpServer())
          .post('/urls')
          .send({ originalUrl: longUrl })
          .expect(201);

        expect(response.body.shortCode).toHaveLength(8);
      });
    });

    describe('GET /:shortCode', () => {
      it('should return 404 for non-existent short code', async () => {
        const nonExistentShortCode = 'nonexist';

        const response = await request(app.getHttpServer())
          .get(`/${nonExistentShortCode}`)
          .expect(404);

        expect(response.body.message).toBe('URL not found');
        expect(response.body.error).toBe('URL not found');
      });

      it('should handle invalid short code format', async () => {
        const invalidShortCode = 'invalid!@#';

        const response = await request(app.getHttpServer())
          .get(`/${invalidShortCode}`)
          .expect(404);

        expect(response.body.message).toBe('URL not found');
      });

      it('should handle empty short code', async () => {
        const response = await request(app.getHttpServer())
          .get('/')
          .expect(404);

        expect(response.body.message).toBe('Not found');
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle malformed JSON requests', async () => {
      const response = await request(app.getHttpServer())
        .post('/urls')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(400);
    });

    it('should handle unsupported HTTP methods', async () => {
      const response = await request(app.getHttpServer())
        .put('/urls')
        .send({ originalUrl: 'https://example.com/test' })
        .expect(404);
    });

    it('should handle non-existent routes', async () => {
      const response = await request(app.getHttpServer())
        .get('/non-existent-route')
        .expect(404);
    });
  });

  describe('CORS', () => {
    it('should allow requests from allowed origin', async () => {
      const response = await request(app.getHttpServer())
        .post('/urls')
        .set('Origin', 'http://localhost:3000')
        .send({ originalUrl: 'https://example.com/test' })
        .expect(201);

      expect(response.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    });
  });
});
