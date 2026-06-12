import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';

let mongo: MongoMemoryServer;
const app = createApp();

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe('POST /auth/register', () => {
  it('returns 201 with a token', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'route@test.com', password: 'supersecret' });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
  });
});

describe('GET /auth/me', () => {
  it('returns 200 with the profile when authenticated', async () => {
    const { body } = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'route@test.com', password: 'supersecret' });
    const me = await request(app)
      .get('/api/v1/auth/me')
      .set('authorization', `Bearer ${body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.email).toBe('route@test.com');
  });

  it('returns 401 without a token', async () => {
    expect((await request(app).get('/api/v1/auth/me')).status).toBe(401);
  });
});
