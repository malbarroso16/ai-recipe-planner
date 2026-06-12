import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { registerUser, loginUser, getUserProfile } from '../src/services/authService.js';
import { AppError } from '../src/utils/AppError.js';

let mongo: MongoMemoryServer;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe('registerUser', () => {
  it('returns a typed UserResponse and a token', async () => {
    const result = await registerUser('new@test.com', 'password123');
    expect(result.user.id).toBeTruthy();
    expect(result.user.email).toBe('new@test.com');
    expect(typeof result.token).toBe('string');
    expect((result.user as any)._id).toBeUndefined();
    expect((result.user as any).__v).toBeUndefined();
  });

  it('throws EMAIL_TAKEN when the same email is used twice', async () => {
    await registerUser('dupe@test.com', 'password123');
    await expect(registerUser('dupe@test.com', 'password123'))
      .rejects.toMatchObject({ code: 'EMAIL_TAKEN' });
  });
});

describe('loginUser', () => {
  it('returns a token on correct credentials', async () => {
    await registerUser('login@test.com', 'password123');
    const { token } = await loginUser('login@test.com', 'password123');
    expect(token).toBeTruthy();
  });

  it('throws BAD_CREDENTIALS on wrong password', async () => {
    await expect(loginUser('login@test.com', 'wrong'))
      .rejects.toMatchObject({ code: 'BAD_CREDENTIALS' });
  });
});

describe('getUserProfile', () => {
  it('throws NOT_FOUND for an unknown id', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    await expect(getUserProfile(fakeId))
      .rejects.toBeInstanceOf(AppError);
  });
});
