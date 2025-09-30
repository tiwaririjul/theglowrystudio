import jwt from 'jsonwebtoken';
import { nanoid } from 'nanoid';
import { env } from '../config/env.js';
import { redisClient } from '../loaders/redis.js';

const ACCESS_EXPIRES_IN = '15m';
const REFRESH_TTL_SECONDS = 12 * 24 * 60 * 60; // 12 days

export function signAccessToken(userId) {
  return jwt.sign({ sub: userId }, env.jwtSecret, { expiresIn: ACCESS_EXPIRES_IN });
}

export async function signRefreshToken(userId) {
  const jti = nanoid();
  const token = jwt.sign({ sub: userId, jti }, env.jwtSecret, { expiresIn: REFRESH_TTL_SECONDS });
  await redisClient.setex(`refresh:${jti}`, REFRESH_TTL_SECONDS, String(userId));
  return { token, jti };
}

export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

export async function rotateRefreshToken(oldToken) {
  const payload = verifyToken(oldToken);
  const stored = await redisClient.get(`refresh:${payload.jti}`);
  if (!stored) {
    const err = new Error('Refresh token expired or invalid');
    err.statusCode = 401;
    throw err;
  }
  await redisClient.del(`refresh:${payload.jti}`);
  const accessToken = signAccessToken(payload.sub);
  const { token: refreshToken, jti } = await signRefreshToken(payload.sub);
  return { accessToken, refreshToken, jti };
}

export async function revokeRefreshToken(token) {
  try {
    const payload = verifyToken(token);
    await redisClient.del(`refresh:${payload.jti}`);
  } catch {
    // ignore
  }
}







