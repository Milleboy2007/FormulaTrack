import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/configure-app.js';

describe('Versionnement de l’API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app); // mêmes préfixe et versionnement que main.ts
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /api répond (contrôleur non versionné)', () => {
    return request(app.getHttpServer())
      .get('/api')
      .expect(200)
      .expect('Hello World!');
  });

  it.each(['/api/v1/pilotes', '/api/v1/circuits', '/api/v1/courses'])(
    'GET %s répond 200',
    (url) => request(app.getHttpServer()).get(url).expect(200),
  );

  it.each(['/pilotes', '/api/pilotes', '/api/v2/pilotes'])(
    'GET %s répond 404 (sans préfixe ou mauvaise version)',
    (url) => request(app.getHttpServer()).get(url).expect(404),
  );
});
