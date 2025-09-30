import otpGenerator from 'otp-generator';
import dayjs from 'dayjs';
import { redisClient } from '../../loaders/redis.js';
import { env } from '../../config/env.js';
import { UserModel } from '../../models/User.model.js';
import { signAccessToken, signRefreshToken } from '../../utils/tokens.js';

function otpKey(phone) {
  return `otp:${phone}`;
}

export async function startPhoneOtp(phone) {
  const otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false });
  const ttlSeconds = env.otpExpMinutes * 60;
  await redisClient.setex(otpKey(phone), ttlSeconds, otp);
  // TODO: integrate SMS provider here
  return { ok: true, phone, expiresAt: dayjs().add(env.otpExpMinutes, 'minute').toISOString() };
}

export async function verifyPhoneOtp(phone, otp) {
  const cached = await redisClient.get(otpKey(phone));
  if (!cached || cached !== otp) {
    const error = new Error('Invalid or expired OTP');
    error.statusCode = 400;
    throw error;
  }
  await redisClient.del(otpKey(phone));

  let user = await UserModel.findOne({ phone });
  if (!user) {
    user = await UserModel.create({ phone });
  }

  const accessToken = signAccessToken(user._id.toString());
  const { token: refreshToken } = await signRefreshToken(user._id.toString());
  return { ok: true, accessToken, refreshToken, user: { id: user._id, phone: user.phone, name: user.name } };
}


