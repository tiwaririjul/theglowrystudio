import { UserModel } from '../../models/User.model.js';
import { signAccessToken, signRefreshToken } from '../../utils/tokens.js';

// This service is called after frontend NextAuth verifies the user and sends us profile
// payload: { provider: 'google'|'facebook', id, email, name, avatarUrl }
export async function upsertUserFromOAuth(payload) {
  const { provider, id, email, name, avatarUrl } = payload;
  const query = provider === 'google' ? { 'oauth.googleId': id } : { 'oauth.facebookId': id };

  let user = await UserModel.findOne({ $or: [query, { email }] });
  if (!user) {
    user = await UserModel.create({ email, name, avatarUrl, oauth: provider === 'google' ? { googleId: id } : { facebookId: id } });
  } else {
    if (provider === 'google' && !user.oauth.googleId) user.oauth.googleId = id;
    if (provider === 'facebook' && !user.oauth.facebookId) user.oauth.facebookId = id;
    if (name && !user.name) user.name = name;
    if (avatarUrl && !user.avatarUrl) user.avatarUrl = avatarUrl;
    await user.save();
  }

  const accessToken = signAccessToken(user._id.toString());
  const { token: refreshToken } = await signRefreshToken(user._id.toString());
  return { user: { id: user._id, email: user.email, name: user.name }, accessToken, refreshToken };
}







