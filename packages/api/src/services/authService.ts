import { User } from '../models/user.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';
import { toUserResponse } from '../utils/mappers.js';
import { AppError } from '../utils/AppError.js';
import type { AuthResult, UserResponse } from '../types/index.js';

export async function registerUser(
  email: string,
  password: string,
  dietaryPreferences: string[] = [],
): Promise<AuthResult> {
  const existing = await User.findOne({ email });
  if (existing) throw new AppError(409, 'EMAIL_TAKEN', 'Email already registered');

  const user = await User.create({
    email,
    passwordHash: await hashPassword(password),
    dietaryPreferences,
  });
  return { user: toUserResponse(user), token: signToken(user.id) };
}

export async function loginUser(
  email: string,
  password: string,
): Promise<{ token: string }> {
  const user = await User.findOne({ email });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw new AppError(401, 'BAD_CREDENTIALS', 'Email or password is incorrect');
  }
  return { token: signToken(user.id) };
}

export async function getUserProfile(userId: string): Promise<UserResponse> {
  const user = await User.findById(userId);
  if (!user) throw new AppError(404, 'NOT_FOUND', 'User not found');
  return toUserResponse(user);
}
