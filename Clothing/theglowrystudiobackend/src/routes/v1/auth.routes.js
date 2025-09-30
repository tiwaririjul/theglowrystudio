import { Router } from 'express';
import { startPhoneOtp, verifyPhoneOtp } from '../../services/auth/phone.service.js';
import { upsertUserFromOAuth } from '../../services/auth/oauth.service.js';
import { rotateRefreshToken, revokeRefreshToken } from '../../utils/tokens.js';

const router = Router();

router.post('/phone/start', async (req, res, next) => {
  try {
    const { phone } = req.body;
    const result = await startPhoneOtp(phone);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/phone/verify', async (req, res, next) => {
  try {
    const { phone, otp } = req.body;
    const result = await verifyPhoneOtp(phone, otp);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

// Placeholders for OAuth init URLs (handled on frontend/NextAuth)
router.get('/oauth/providers', (_req, res) => {
  res.json({ providers: ['google', 'facebook'] });
});

// NextAuth will POST user profile to this endpoint after successful OAuth
router.post('/oauth/callback', async (req, res, next) => {
  try {
    const payload = req.body; // { provider, id, email, name, avatarUrl }
    const result = await upsertUserFromOAuth(payload);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const tokens = await rotateRefreshToken(refreshToken);
    res.json(tokens);
  } catch (err) {
    next(err);
  }
});

router.post('/logout', async (req, res) => {
  const { refreshToken } = req.body;
  await revokeRefreshToken(refreshToken);
  res.json({ ok: true });
});

export default router;


