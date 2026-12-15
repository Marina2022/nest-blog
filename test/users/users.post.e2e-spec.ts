import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types';
import { ConfigService } from '@nestjs/config';
import { dropDatabase } from '../helpers/drop-database.helper';
import { bootstrapNestApplication } from '../helpers/bootstrap-nest-application.helper';
import request from 'supertest';
import {
  completeUser,
  userMissingEmail,
  userMissingFirstName,
  userMissingPassword,
} from './users.post.e2e-spec.sample-data';

describe('[Users] @Post Endpoints', () => {
  let app: INestApplication<App>;
  let config: ConfigService;

  beforeEach(async () => {
    app = await bootstrapNestApplication();
    config = app.get<ConfigService>(ConfigService);
  });

  afterEach(async () => {
    await dropDatabase(config);
    await app.close();
  });

  it('/users - public endpoint', async () => {
    return request(app.getHttpServer())
      .post('/users')
      .send({})
      .expect(400);
  });

  it('/users - name is required', () => {
    return request(app.getHttpServer())
      .post('/users')
      .send(userMissingFirstName)
      .expect(400);
  });

  it('/users - password is required', () => {
    return request(app.getHttpServer())
      .post('/users')
      .send(userMissingPassword)
      .expect(400);
  });

  it('/users - email is required', () => {
    return request(app.getHttpServer())
      .post('/users')
      .send(userMissingEmail)
      .expect(400);
  });

  it('/users - Valid request successfully creates user', async () => {
    return request(app.getHttpServer())
      .post('/users')
      .send(completeUser)
      .expect(201)
      .then(({ body }) => {
        expect(body.data.name).toEqual(completeUser.name);
      });
  });

  it('/users - password is not return in response', async ()=>{
    return request(app.getHttpServer())
      .post('/users')
      .send(completeUser)
      .then(({ body }) => {
        expect(body.data.password).toBeUndefined();
      });
    })


  it('/users - googleId is not return in response', async ()=>{
    return request(app.getHttpServer())
      .post('/users')
      .send(completeUser)
      .then(({ body }) => {
        expect(body.data.googleId).toBeUndefined();
      });
  })
});
